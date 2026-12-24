import AsyncStorage from '@react-native-async-storage/async-storage';
import { cacheKeys, readRaw, writeRaw } from './cache';

/**
 * Local demo backend.
 *
 * When `.env` has no Firebase keys, DHA runs against AsyncStorage so the whole
 * UI can be reviewed (and demoed for the school project) without a network.
 * Passwords here are lightly hashed — this is NOT secure storage. As soon as
 * Firebase keys are present, every service switches to Firebase automatically.
 */

export interface DemoAccount {
  uid: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
  twoFactorEnabled: boolean;
}

type DemoAccounts = Record<string, DemoAccount>; // keyed by lowercased email

/** Cheap non-cryptographic hash — demo only. */
function hash(value: string): string {
  let h = 5381;
  for (let i = 0; i < value.length; i++) h = (h * 33) ^ value.charCodeAt(i);
  return (h >>> 0).toString(16);
}

const uid = () => `demo_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

async function readAccounts(): Promise<DemoAccounts> {
  return readRaw<DemoAccounts>(cacheKeys.demoUsers, {});
}

async function writeAccounts(accounts: DemoAccounts): Promise<void> {
  await writeRaw(cacheKeys.demoUsers, accounts);
}

export class DemoError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function demoRegister(name: string, email: string, password: string): Promise<DemoAccount> {
  const key = email.trim().toLowerCase();
  const accounts = await readAccounts();
  if (accounts[key]) {
    throw new DemoError('auth/email-already-in-use', 'That email is already registered.');
  }
  const account: DemoAccount = {
    uid: uid(),
    name: name.trim(),
    email: key,
    passwordHash: hash(password),
    createdAt: Date.now(),
    twoFactorEnabled: false,
  };
  accounts[key] = account;
  await writeAccounts(accounts);
  await demoSetSession(account.uid);
  return account;
}

export async function demoLogin(email: string, password: string): Promise<DemoAccount> {
  const key = email.trim().toLowerCase();
  const accounts = await readAccounts();
  const account = accounts[key];
  if (!account) throw new DemoError('auth/user-not-found', 'No account found with that email.');
  if (account.passwordHash !== hash(password)) {
    throw new DemoError('auth/invalid-credential', 'Email or password is incorrect.');
  }
  await demoSetSession(account.uid);
  return account;
}

export type DemoSessionListener = (uid: string | null) => void;
const sessionListeners = new Set<DemoSessionListener>();

/** Subscribe to demo session changes so AuthContext stays in sync. */
export function onDemoSessionChange(listener: DemoSessionListener): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function emitSession(uid: string | null): void {
  sessionListeners.forEach((listener) => {
    try {
      listener(uid);
    } catch {
      // a broken listener must never break auth
    }
  });
}

export async function demoLogout(): Promise<void> {
  await AsyncStorage.removeItem(cacheKeys.session);
  emitSession(null);
}

export async function demoSetSession(sessionUid: string | null): Promise<void> {
  if (!sessionUid) {
    await AsyncStorage.removeItem(cacheKeys.session);
    emitSession(null);
    return;
  }
  await writeRaw(cacheKeys.session, sessionUid);
  emitSession(sessionUid);
}

export async function demoSessionUid(): Promise<string | null> {
  return readRaw<string | null>(cacheKeys.session, null);
}

export async function demoAccountByUid(sessionUid: string): Promise<DemoAccount | null> {
  const accounts = await readAccounts();
  return Object.values(accounts).find((a) => a.uid === sessionUid) ?? null;
}

export async function demoUpdateAccount(
  sessionUid: string,
  patch: Partial<Pick<DemoAccount, 'name' | 'twoFactorEnabled' | 'passwordHash'>>
): Promise<void> {
  const accounts = await readAccounts();
  const entry = Object.entries(accounts).find(([, a]) => a.uid === sessionUid);
  if (!entry) return;
  accounts[entry[0]] = { ...entry[1], ...patch };
  await writeAccounts(accounts);
}

export async function demoResetPassword(email: string): Promise<void> {
  const accounts = await readAccounts();
  if (!accounts[email.trim().toLowerCase()]) {
    throw new DemoError('auth/user-not-found', 'No account found with that email.');
  }
}

export async function demoDeleteAccount(sessionUid: string): Promise<void> {
  const accounts = await readAccounts();
  const entry = Object.entries(accounts).find(([, a]) => a.uid === sessionUid);
  if (entry) {
    delete accounts[entry[0]];
    await writeAccounts(accounts);
  }
  await demoLogout();
}

export const hashPassword = hash;

/** Generic per-user document store used by the demo data services. */
export async function demoWriteDoc<T>(collection: string, sessionUid: string, value: T): Promise<void> {
  await writeRaw(`dha:demo:${collection}:${sessionUid}`, value);
}

export async function demoReadDoc<T>(collection: string, sessionUid: string, fallback: T): Promise<T> {
  return readRaw<T>(`dha:demo:${collection}:${sessionUid}`, fallback);
}

export async function demoRemoveDoc(collection: string, sessionUid: string): Promise<void> {
  await AsyncStorage.removeItem(`dha:demo:${collection}:${sessionUid}`);
}

/** Demo-mode password change (verifies the current password first). */
export async function demoChangePassword(
  sessionUid: string,
  currentPassword: string,
  nextPassword: string
): Promise<void> {
  const accounts = await readAccounts();
  const entry = Object.entries(accounts).find(([, a]) => a.uid === sessionUid);
  if (!entry) throw new DemoError('auth/user-not-found', 'No account found.');
  if (entry[1].passwordHash !== hash(currentPassword)) {
    throw new DemoError('auth/wrong-password', 'Current password is incorrect.');
  }
  accounts[entry[0]] = { ...entry[1], passwordHash: hash(nextPassword) };
  await writeAccounts(accounts);
}
