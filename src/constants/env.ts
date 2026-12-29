/**
 * Firebase + app configuration.
 *
 * Values come from `.env` (EXPO_PUBLIC_*). NF-020: rotating a Firebase project
 * only requires editing `.env` — no source changes.
 *
 * NOTE: these keys are *client identifiers*, not secrets. Real protection
 * comes from Firestore/Storage Security Rules (see firestore.rules).
 */

const read = (key: string, fallback = ''): string => {
  const value = process.env[key as keyof typeof process.env];
  return typeof value === 'string' && value.length > 0 ? value : fallback;
};

export const firebaseConfig = {
  apiKey: read('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: read('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: read('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: read('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: read('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: read('EXPO_PUBLIC_FIREBASE_APP_ID'),
  measurementId: read('EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID'),
};

/** True when a full set of keys is present (regardless of whether they work). */
export const hasFirebaseKeys = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

const forceDemo = read('EXPO_PUBLIC_FORCE_DEMO', 'false') === 'true';

/**
 * Effective backend switch.
 * Set EXPO_PUBLIC_FORCE_DEMO=true to keep using the local store even when keys
 * are present — useful until Authentication/Firestore/Storage are provisioned
 * in the Firebase console.
 */
export const isFirebaseConfigured = hasFirebaseKeys && !forceDemo;

export const appConfig = {
  name: 'Daily Health Assistant',
  shortName: 'DHA',
  version: '1.0.0',
  /** Show the generated OTP on screen (school demo / Expo Go). */
  demo2fa: read('EXPO_PUBLIC_DEMO_2FA', 'true') === 'true',
  /**
   * Cloud Storage requires the Blaze plan on new Firebase projects. Set to
   * `false` on a Spark project so avatar/document uploads fail with a clear
   * message instead of crashing. Demo mode ignores this flag.
   */
  storageEnabled: read('EXPO_PUBLIC_STORAGE_ENABLED', 'true') === 'true',
  useEmulators: read('EXPO_PUBLIC_USE_EMULATORS', 'false') === 'true',
  functionsRegion: read('EXPO_PUBLIC_FUNCTIONS_REGION', 'us-central1'),
  /** Session timeout option required by FR-004. */
  idleTimeoutMinutes: 60,
  supportEmail: 'support@dha-app.com',
  privacyPolicyUrl: 'https://example.com/dha/privacy',
  disclaimer:
    'DHA gives general wellness guidance based on WHO BMI standards. It is not a medical diagnosis. ' +
    'Always consult a qualified health professional before changing diet, exercise or medication.',
};
