import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';
import { cacheKeys, readCache, writeCache } from './cache';
import { demoAccountByUid, demoReadDoc, demoWriteDoc } from './demoBackend';
import type { AppUser } from './auth.service';
import type { UserProfile } from '@/types';
import { isOfflineError, logError } from '@/utils/errors';

const USERS = 'users';

function defaultProfile(user: AppUser): UserProfile {
  return {
    userId: user.uid,
    name: user.displayName || user.email.split('@')[0] || 'DHA user',
    email: user.email,
    photoURL: user.photoURL ?? null,
    createdAt: Date.now(),
    subscriptionStatus: 'free',
    twoFactorEnabled: false,
    onboardingComplete: false,
    role: 'user',
    consentAcceptedAt: null,
    preferences: { theme: 'system', language: 'en', notificationsEnabled: true },
  };
}

/** Create the users/{uid} document on first sign-in (idempotent). */
export async function ensureUserProfile(user: AppUser): Promise<UserProfile> {
  if (!isFirebaseConfigured) {
    const existing = await demoReadDoc<UserProfile | null>('profile', user.uid, null);
    const account = await demoAccountByUid(user.uid);
    const profile: UserProfile = {
      ...defaultProfile(user),
      ...(existing ?? {}),
      // keep the security flag in sync with the account record
      twoFactorEnabled: account ? account.twoFactorEnabled : (existing?.twoFactorEnabled ?? false),
    };
    await demoWriteDoc('profile', user.uid, profile);
    await writeCache(cacheKeys.profile(user.uid), profile);
    return profile;
  }

  const ref = doc(getDb(), USERS, user.uid);
  const snap = await getDoc(ref);
  const existing = snap.exists() ? (snap.data() as Partial<UserProfile>) : {};
  const profile: UserProfile = { ...defaultProfile(user), ...existing, userId: user.uid };
  // Idempotent: creates the document on first sign-in and backfills missing
  // fields (e.g. after a partial write) without overwriting user choices.
  await setDoc(
    ref,
    { ...profile, createdAt: existing.createdAt ?? serverTimestamp() },
    { merge: true }
  );
  await writeCache(cacheKeys.profile(user.uid), profile);
  return profile;
}

/** Read profile, falling back to the offline cache (NF-014). */
export async function getProfile(uid: string): Promise<UserProfile | null> {
  const cached = await readCache<UserProfile>(cacheKeys.profile(uid));
  if (!isFirebaseConfigured) {
    const profile = await demoReadDoc<UserProfile | null>('profile', uid, null);
    return profile ?? cached?.value ?? null;
  }
  try {
    const snap = await getDoc(doc(getDb(), USERS, uid));
    if (!snap.exists()) return cached?.value ?? null;
    const profile = { userId: uid, ...snap.data() } as UserProfile;
    await writeCache(cacheKeys.profile(uid), profile);
    return profile;
  } catch (error) {
    if (isOfflineError(error)) return cached?.value ?? null;
    logError('user.getProfile', error);
    throw error;
  }
}

export async function updateUserProfile(uid: string, patch: Partial<UserProfile>): Promise<void> {
  if (!isFirebaseConfigured) {
    const current = await demoReadDoc<UserProfile | null>('profile', uid, null);
    if (current) await demoWriteDoc('profile', uid, { ...current, ...patch, updatedAt: Date.now() });
    const cached = await readCache<UserProfile>(cacheKeys.profile(uid));
    if (cached) await writeCache(cacheKeys.profile(uid), { ...cached.value, ...patch, updatedAt: Date.now() });
    return;
  }
  await setDoc(doc(getDb(), USERS, uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
  const cached = await readCache<UserProfile>(cacheKeys.profile(uid));
  if (cached) await writeCache(cacheKeys.profile(uid), { ...cached.value, ...patch });
}

export async function setOnboardingComplete(uid: string): Promise<void> {
  await updateUserProfile(uid, { onboardingComplete: true });
}

/** Live profile updates (e.g. subscription badge refreshes immediately). */
export function subscribeToProfile(
  uid: string,
  callback: (profile: UserProfile | null) => void,
  onError?: (error: unknown) => void
): () => void {
  if (!isFirebaseConfigured) {
    let active = true;
    (async () => {
      const profile = await demoReadDoc<UserProfile | null>('profile', uid, null);
      if (active) callback(profile);
    })();
    return () => {
      active = false;
    };
  }

  return onSnapshot(
    doc(getDb(), USERS, uid),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      const profile = { userId: uid, ...snap.data() } as UserProfile;
      void writeCache(cacheKeys.profile(uid), profile);
      callback(profile);
    },
    (error) => {
      logError('user.subscribe', error);
      onError?.(error);
    }
  );
}
