/**
 * Maps Firebase / network errors to clear, actionable messages (NF-012, NF-013).
 */

interface FirebaseLikeError {
  code?: string;
  message?: string;
}

const AUTH_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'That email is already registered. Try signing in instead.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/weak-password': 'Choose a stronger password (at least 8 characters, letters and numbers).',
  'auth/user-not-found': 'No account found with that email.',
  'auth/wrong-password': 'Incorrect password. Try again or reset it.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection. Check your network and retry.',
  'auth/user-disabled': 'This account has been disabled. Contact support.',
  'auth/requires-recent-login': 'For your security, please sign in again to continue.',
  'auth/operation-not-allowed': 'Email/password sign-in is disabled in your Firebase project.',
  'auth/missing-password': 'Enter your password.',
  'auth/invalid-verification-code': 'That code is not correct. Check and try again.',
  'auth/code-expired': 'That code has expired. Request a new one.',
  'auth/quota-exceeded': 'Verification limit reached. Try again later.',
  'auth/configuration-not-found':
    'Firebase Authentication is not enabled for this project yet. In the Firebase console open Authentication → Sign-in method → enable Email/Password.',
  'auth/api-key-not-valid':
    'This Firebase API key is not valid. Check the values in your .env file against the Firebase console.',
  'auth/invalid-api-key':
    'This Firebase API key is not valid. Check the values in your .env file against the Firebase console.',
  'auth/internal-error': 'Firebase returned an internal error. Check that Authentication and Firestore are enabled.',
  'auth/unauthorized-domain':
    'This domain is not authorised for sign-in. Add it under Authentication → Settings → Authorized domains.',
};

const FIRESTORE_MESSAGES: Record<string, string> = {
  'permission-denied': 'You do not have permission to do that.',
  unavailable: 'You appear to be offline. Changes will sync when you reconnect.',
  'not-found': 'That record no longer exists.',
  'failed-precondition': 'The request could not be completed. Please retry.',
  'resource-exhausted': 'Too many requests right now. Please slow down.',
  cancelled: 'The request was cancelled.',
};

const STORAGE_MESSAGES: Record<string, string> = {
  'storage/unauthorized': 'You are not allowed to upload this file.',
  'storage/canceled': 'Upload cancelled.',
  'storage/unknown': 'Upload failed. Please try again.',
  'storage/quota-exceeded': 'Storage quota exceeded for this project.',
  'storage/retry-limit-exceeded': 'Upload timed out. Check your connection and retry.',
};

export function toUserMessage(error: unknown): string {
  const err = error as FirebaseLikeError;
  const code = err?.code ?? '';
  if (AUTH_MESSAGES[code]) return AUTH_MESSAGES[code];
  if (FIRESTORE_MESSAGES[code]) return FIRESTORE_MESSAGES[code];
  if (STORAGE_MESSAGES[code]) return STORAGE_MESSAGES[code];
  if (typeof err?.message === 'string' && /network|offline/i.test(err.message)) {
    return 'No internet connection. Check your network and try again.';
  }
  // Diagnostic fallback: surface the real Firebase code/short message instead of
  // hiding it behind a generic string, so onboarding/backend issues are actionable.
  if (typeof err?.message === 'string' && err.message.length < 160) return err.message;
  if (code) return `${code}: ${String(err?.message ?? '').slice(0, 110)}`;
  if (typeof err?.message === 'string' && err.message) return err.message.slice(0, 140);
  return 'Something went wrong. Please try again.';
}

export function isOfflineError(error: unknown): boolean {
  const code = (error as FirebaseLikeError)?.code ?? '';
  const message = (error as FirebaseLikeError)?.message ?? '';
  return (
    code === 'unavailable' ||
    code === 'auth/network-request-failed' ||
    /network|offline|failed to fetch/i.test(message)
  );
}

export function logError(scope: string, error: unknown): void {
  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.warn(`[dha:${scope}]`, error);
  }
}
