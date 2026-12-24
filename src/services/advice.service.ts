import {
  addDoc,
  collection,
  getDocs,
  limit as fsLimit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';
import { cacheKeys, readCache, writeCache } from './cache';
import { demoReadDoc, demoWriteDoc } from './demoBackend';
import { buildAdvice } from './adviceEngine';
import type { AdviceBundle, AdviceRecord, HealthData } from '@/types';
import { isOfflineError, logError } from '@/utils/errors';

const ADVICE = 'advice';

/**
 * FR-018 .. FR-021: generate advice from the user's profile, persist it to the
 * `advice` collection, and cache it so it stays readable offline.
 *
 * To use an LLM later, call your Cloud Function here and set `aiGenerated: true`
 * on the returned record; the UI already labels the source.
 */
export async function generateAdvice(
  health: HealthData,
  isPremium: boolean,
  options: { persist?: boolean } = {}
): Promise<AdviceBundle> {
  const bundle = buildAdvice(health, isPremium);
  await writeCache(cacheKeys.advice(health.userId), bundle);

  if (options.persist === false) return bundle;

  const record: Omit<AdviceRecord, 'adviceId'> = {
    userId: health.userId,
    bmiCategory: bundle.bmiCategory,
    bmi: bundle.bmi,
    medicalConditions: bundle.medicalConditions,
    feedingAdvice: bundle.feedingAdvice,
    exerciseAdvice: bundle.exerciseAdvice,
    aiGenerated: bundle.aiGenerated,
    incomeTier: bundle.incomeTier,
    region: bundle.region,
    foodSuggestions: bundle.foodSuggestions,
    exerciseSuggestions: bundle.exerciseSuggestions,
    createdAt: Date.now(),
  };

  try {
    if (!isFirebaseConfigured) {
      const history = await getAdviceHistory(health.userId, 40);
      await demoWriteDoc('adviceHistory', health.userId, [
        { ...record, adviceId: `demo_${record.createdAt}` },
        ...history,
      ].slice(0, 40));
      return bundle;
    }
    const ref = await addDoc(collection(getDb(), ADVICE), record);
    const history = await getAdviceHistory(health.userId, 40);
    await writeCache(cacheKeys.adviceHistory(health.userId), [
      { ...record, adviceId: ref.id },
      ...history,
    ].slice(0, 40));
  } catch (error) {
    // Advice generation must never block the UI (NF-013).
    logError('advice.persist', error);
  }
  return bundle;
}

export async function getLatestAdvice(uid: string): Promise<AdviceBundle | null> {
  const cached = await readCache<AdviceBundle>(cacheKeys.advice(uid));
  return cached?.value ?? null;
}

export async function getAdviceHistory(uid: string, max = 20): Promise<AdviceRecord[]> {
  const cached = await readCache<AdviceRecord[]>(cacheKeys.adviceHistory(uid));
  if (!isFirebaseConfigured) {
    return await demoReadDoc<AdviceRecord[]>('adviceHistory', uid, cached?.value ?? []);
  }
  try {
    const snap = await getDocs(
      query(
        collection(getDb(), ADVICE),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        fsLimit(max)
      )
    );
    const records = snap.docs.map((d) => ({ adviceId: d.id, ...(d.data() as Omit<AdviceRecord, 'adviceId'>) }));
    await writeCache(cacheKeys.adviceHistory(uid), records);
    return records;
  } catch (error) {
    if (isOfflineError(error)) return cached?.value ?? [];
    logError('advice.history', error);
    return cached?.value ?? [];
  }
}
