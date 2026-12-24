import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from './firebase';
import {
  demoAccountByUid,
  demoDeleteAccount,
  demoLogin,
  demoLogout,
  demoRegister,
  demoResetPassword,
  demoSessionUid,
  demoUpdateAccount,
  onDemoSessionChange,
} from './demoBackend';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
}

const toAppUser = (user: User): AppUser => ({
  uid: user.uid,
  email: user.email ?? '',
  displayName: user.displayName ?? '',
  photoURL: user.photoURL,
});

/** Subscribe to auth state (Firebase listener, or demo session polling-free read). */
export function subscribeToAuthState(callback: (user: AppUser | null) => void): () => void {
  if (!isFirebaseConfigured) {
    let cancelled = false;

    const resolve = async (sessionUid: string | null) => {
      const account = sessionUid ? await demoAccountByUid(sessionUid) : null;
      if (cancelled) return;
      callback(
        account
          ? { uid: account.uid, email: account.email, displayName: account.name, photoURL: null }
          : null
      );
    };

    void (async () => resolve(await demoSessionUid()))();
    const unsubscribe = onDemoSessionChange((uid) => void resolve(uid));

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }

  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, (user) => callback(user ? toAppUser(user) : null));
}

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
}): Promise<AppUser> {
  const email = params.email.trim().toLowerCase();
  if (!isFirebaseConfigured) {
    const account = await demoRegister(params.name, email, params.password);
    return { uid: account.uid, email: account.email, displayName: account.name, photoURL: null };
  }
  const auth = getFirebaseAuth();
  const credential = await createUserWithEmailAndPassword(auth, email, params.password);
  await updateProfile(credential.user, { displayName: params.name.trim() });
  return toAppUser({ ...credential.user, displayName: params.name.trim() } as User);
}

export async function signInUser(email: string, password: string): Promise<AppUser> {
  if (!isFirebaseConfigured) {
    const account = await demoLogin(email, password);
    return { uid: account.uid, email: account.email, displayName: account.name, photoURL: null };
  }
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim().toLowerCase(), password);
  return toAppUser(credential.user);
}

export async function signOutUser(): Promise<void> {
  if (!isFirebaseConfigured) {
    await demoLogout();
    return;
  }
  await signOut(getFirebaseAuth());
}

export async function sendResetEmail(email: string): Promise<void> {
  if (!isFirebaseConfigured) {
    await demoResetPassword(email);
    return;
  }
  await sendPasswordResetEmail(getFirebaseAuth(), email.trim().toLowerCase());
}

export async function currentAppUser(): Promise<AppUser | null> {
  if (!isFirebaseConfigured) {
    const sessionUid = await demoSessionUid();
    const account = sessionUid ? await demoAccountByUid(sessionUid) : null;
    return account
      ? { uid: account.uid, email: account.email, displayName: account.name, photoURL: null }
      : null;
  }
  const user = getFirebaseAuth().currentUser;
  return user ? toAppUser(user) : null;
}

/** NF-005: password change always requires a recent login (re-authentication). */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  if (!isFirebaseConfigured) {
    const sessionUid = await demoSessionUid();
    if (!sessionUid) throw new Error('Not signed in.');
    const { demoChangePassword } = await import('./demoBackend');
    await demoChangePassword(sessionUid, currentPassword, newPassword);
    return;
  }
  const user = getFirebaseAuth().currentUser;
  if (!user || !user.email) throw new Error('Not signed in.');
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  const { updatePassword } = await import('firebase/auth');
  await updatePassword(user, newPassword);
}

export async function deleteAccount(currentPassword: string): Promise<void> {
  if (!isFirebaseConfigured) {
    const sessionUid = await demoSessionUid();
    if (!sessionUid) throw new Error('Not signed in.');
    await demoDeleteAccount(sessionUid);
    return;
  }
  const user = getFirebaseAuth().currentUser;
  if (!user || !user.email) throw new Error('Not signed in.');
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await deleteUser(user);
}

export async function updateDisplayName(name: string): Promise<void> {
  if (!isFirebaseConfigured) {
    const sessionUid = await demoSessionUid();
    if (sessionUid) await demoUpdateAccount(sessionUid, { name });
    return;
  }
  const user = getFirebaseAuth().currentUser;
  if (user) await updateProfile(user, { displayName: name });
}
