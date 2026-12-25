/**
 * Firebase bootstrap.
 *
 * - Auth uses AsyncStorage persistence so the session survives app restarts (FR-004).
 * - Firestore uses the in-memory cache: IndexedDB-based persistence is not available
 *   in React Native. Offline viewing (NF-014) is provided by services/cache.ts.
 * - 2 new Architecture / Hermes safe.
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  initializeAuth,
  type Auth,
  type Persistence,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  memoryLocalCache,
  type Firestore,
} from 'firebase/firestore';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { appConfig, firebaseConfig, isFirebaseConfigured } from '@/constants/env';

let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;
let _storage: FirebaseStorage | null = null;
let _emulatorsConnected = false;

export function getFirebaseApp(): FirebaseApp {
  if (_app) return _app;
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Add your EXPO_PUBLIC_FIREBASE_* keys to .env and restart Expo.'
    );
  }
  _app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return _app;
}

export function getFirebaseAuth(): Auth {
  if (_auth) return _auth;
  const app = getFirebaseApp();
  try {
    // The React Native build of firebase/auth exposes getReactNativePersistence.
    const mod = require('firebase/auth') as {
      getReactNativePersistence?: (storage: unknown) => Persistence;
    };
    _auth = mod.getReactNativePersistence
      ? initializeAuth(app, { persistence: mod.getReactNativePersistence(AsyncStorage) })
      : getAuth(app);
  } catch {
    _auth = getAuth(app);
  }
  return _auth;
}

export function getDb(): Firestore {
  if (_db) return _db;
  const app = getFirebaseApp();
  _db = initializeFirestore(app, {
    localCache: memoryLocalCache(),
    // Long polling is far more reliable on mobile networks / emulators.
    experimentalAutoDetectLongPolling: true,
  });
  return _db;
}

export function getFirebaseStorage(): FirebaseStorage {
  if (_storage) return _storage;
  if (!appConfig.storageEnabled) {
    throw new Error(
      'Cloud Storage is not enabled for this Firebase project (requires the Blaze plan). ' +
        'Avatar and medical document uploads are unavailable.'
    );
  }
  _storage = getStorage(getFirebaseApp());
  return _storage;
}

/** Optional: point the app at local emulators for development. */
export function connectEmulators(): void {
  if (_emulatorsConnected || !appConfig.useEmulators || !isFirebaseConfigured) return;
  try {
    connectAuthEmulator(getFirebaseAuth(), 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(getDb(), 'localhost', 8080);
    connectStorageEmulator(getFirebaseStorage(), 'localhost', 9199);
    _emulatorsConnected = true;
  } catch {
    _emulatorsConnected = true; // already connected
  }
}

export { isFirebaseConfigured };
