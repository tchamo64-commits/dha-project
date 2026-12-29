import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit as fsLimit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';
import { cacheKeys, readCache, writeCache } from './cache';
import { demoReadDoc, demoWriteDoc } from './demoBackend';
import type { BmiRecord, HealthData } from '@/types';
import { isOfflineError, logError } from '@/utils/errors';

const HEALTH = 'healthData';

/**
 * Firestore rejects `undefined` anywhere inside a document (unlike JSON).
 * Strip undefined-valued keys recursively so optional profile fields never
 * break a write, while keeping `null` (which Firestore accepts).
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripUndefined) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (item !== undefined) out[key] = stripUndefined(item);
    }
    return out as T;
  }
  return value;
}

export async function saveHealthData(health: HealthData): Promise<void> {
  const payload = stripUndefined({ ...health, lastUpdated: Date.now() });
  await writeCache(cacheKeys.health(health.userId), payload);

  if (!isFirebaseConfigured) {
    await demoWriteDoc('health', health.userId, payload);
    return;
  }
  await setDoc(doc(getDb(), HEALTH, health.userId), payload, { merge: true });
}

export async function getHealthData(uid: string): Promise<HealthData | null> {
  const cached = await readCache<HealthData>(cacheKeys.health(uid));
  if (!isFirebaseConfigured) {
    return (await demoReadDoc<HealthData | null>('health', uid, null)) ?? cached?.value ?? null;
  }
  try {
    const snap = await getDoc(doc(getDb(), HEALTH, uid));
    if (!snap.exists()) return cached?.value ?? null;
    const health = snap.data() as HealthData;
    await writeCache(cacheKeys.health(uid), health);
    return health;
  } catch (error) {
    if (isOfflineError(error)) return cached?.value ?? null;
    logError('health.get', error);
    throw error;
  }
}

export function subscribeToHealthData(
  uid: string,
  callback: (health: HealthData | null) => void,
  onError?: (error: unknown) => void
): () => void {
  if (!isFirebaseConfigured) {
    let active = true;
    (async () => {
      const health = await demoReadDoc<HealthData | null>('health', uid, null);
      if (active) callback(health);
    })();
    return () => {
      active = false;
    };
  }
  return onSnapshot(
    doc(getDb(), HEALTH, uid),
    (snap) => {
      const health = snap.exists() ? (snap.data() as HealthData) : null;
      if (health) void writeCache(cacheKeys.health(uid), health);
      callback(health);
    },
    (error) => {
      logError('health.subscribe', error);
      onError?.(error);
    }
  );
}

/** FR-027: BMI history lives in users/{uid}/bmiHistory. */
export async function addBmiRecord(record: Omit<BmiRecord, 'id'>): Promise<void> {
  const cached = await readCache<BmiRecord[]>(cacheKeys.bmiHistory(record.userId));
  const nextCache = [{ ...record, id: `local_${record.recordedAt}` }, ...(cached?.value ?? [])].slice(0, 60);
  await writeCache(cacheKeys.bmiHistory(record.userId), nextCache);

  if (!isFirebaseConfigured) {
    await demoWriteDoc('bmiHistory', record.userId, nextCache);
    return;
  }
  await addDoc(collection(getDb(), 'users', record.userId, 'bmiHistory'), stripUndefined(record));
}

export async function getBmiHistory(uid: string, max = 30): Promise<BmiRecord[]> {
  const cached = await readCache<BmiRecord[]>(cacheKeys.bmiHistory(uid));
  if (!isFirebaseConfigured) {
    return await demoReadDoc<BmiRecord[]>('bmiHistory', uid, cached?.value ?? []);
  }
  try {
    const snap = await getDocs(
      query(
        collection(getDb(), 'users', uid, 'bmiHistory'),
        orderBy('recordedAt', 'desc'),
        fsLimit(max)
      )
    );
    const records = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BmiRecord, 'id'>) }));
    await writeCache(cacheKeys.bmiHistory(uid), records);
    return records;
  } catch (error) {
    if (isOfflineError(error)) return cached?.value ?? [];
    logError('health.bmiHistory', error);
    return cached?.value ?? [];
  }
}
