import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Small AsyncStorage wrapper that powers offline mode (NF-014 / NF-015):
 * the last known health data, advice and profile are cached locally so the
 * user can read them without a connection, then replaced on the next sync.
 */

const PREFIX = 'dha:cache:v1';

export interface CacheEntry<T> {
  value: T;
  cachedAt: number;
}

export const cacheKeys = {
  profile: (uid: string) => `${PREFIX}:profile:${uid}`,
  health: (uid: string) => `${PREFIX}:health:${uid}`,
  advice: (uid: string) => `${PREFIX}:advice:${uid}`,
  adviceHistory: (uid: string) => `${PREFIX}:adviceHistory:${uid}`,
  bmiHistory: (uid: string) => `${PREFIX}:bmiHistory:${uid}`,
  subscription: (uid: string) => `${PREFIX}:subscription:${uid}`,
  documents: (uid: string) => `${PREFIX}:documents:${uid}`,
  theme: `${PREFIX}:theme`,
  session: `${PREFIX}:demoSession`,
  demoUsers: `${PREFIX}:demoUsers`,
} as const;

export async function writeCache<T>(key: string, value: T): Promise<void> {
  try {
    const entry: CacheEntry<T> = { value, cachedAt: Date.now() };
    await AsyncStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Storage full or unavailable — caching is best-effort.
  }
}

export async function readCache<T>(key: string): Promise<CacheEntry<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as CacheEntry<T>;
  } catch {
    return null;
  }
}

export async function readCacheValue<T>(key: string, fallback: T): Promise<T> {
  const entry = await readCache<T>(key);
  return entry ? entry.value : fallback;
}

export async function removeCache(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export async function clearUserCache(uid: string): Promise<void> {
  await Promise.all([
    removeCache(cacheKeys.profile(uid)),
    removeCache(cacheKeys.health(uid)),
    removeCache(cacheKeys.advice(uid)),
    removeCache(cacheKeys.adviceHistory(uid)),
    removeCache(cacheKeys.bmiHistory(uid)),
    removeCache(cacheKeys.subscription(uid)),
    removeCache(cacheKeys.documents(uid)),
  ]);
}

export async function readRaw<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function writeRaw<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}
