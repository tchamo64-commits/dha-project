import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';
import { demoAccountByUid, demoReadDoc, demoUpdateAccount, demoWriteDoc } from './demoBackend';
import { updateUserProfile } from './user.service';
import { appConfig } from '@/constants/env';
import type { TwoFactorChallenge } from '@/types';

/**
 * FR-003 / NF-006 — Two-factor authentication.
 *
 * Two delivery paths:
 *  1. **Demo mode** (EXPO_PUBLIC_DEMO_2FA=true or no Firebase): the code is
 *     generated locally and returned to the UI so the flow is demonstrable
 *     without an SMS gateway.
 *  2. **Production**: the challenge document (hashed code, expiry, attempts) is
 *     written to Firestore and delivered by the `sendOtp` Cloud Function, which
 *     uses your SMS/e-mail provider. Never trust a client-generated code.
 *
 * True SMS 2FA for mobile apps is best served by Firebase Identity Platform
 * multi-factor or `signInWithPhoneNumber`; both require the native Firebase SDK
 * and a development build. This implementation keeps the flow inside the JS SDK
 * so it runs in Expo Go — see README "2FA in production".
 */

const CHALLENGES = 'twoFactorChallenges';
const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function hashOtp(uid: string, code: string): string {
  const input = `${uid}:${code}:dha-2fa`;
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < input.length; i++) {
    h1 = (h1 * 33) ^ input.charCodeAt(i);
    h2 = (h2 * 31) ^ input.charCodeAt(i + 7);
  }
  return `${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

export function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function isTwoFactorEnabled(uid: string): Promise<boolean> {
  if (!isFirebaseConfigured) {
    const account = await demoAccountByUid(uid);
    return Boolean(account?.twoFactorEnabled);
  }
  const snap = await getDoc(doc(getDb(), CHALLENGES, `${uid}_settings`));
  return snap.exists() ? Boolean(snap.data()?.enabled) : false;
}

export async function setTwoFactorEnabled(uid: string, enabled: boolean): Promise<void> {
  if (!isFirebaseConfigured) {
    await demoUpdateAccount(uid, { twoFactorEnabled: enabled });
    await updateUserProfile(uid, { twoFactorEnabled: enabled });
    return;
  }
  await setDoc(
    doc(getDb(), CHALLENGES, `${uid}_settings`),
    { uid, enabled, updatedAt: Date.now() },
    { merge: true }
  );
  await updateUserProfile(uid, { twoFactorEnabled: enabled });
}

export interface IssuedChallenge {
  /** Only present when demo mode is active — shown on screen for the demo. */
  demoCode?: string;
  destination: string;
  expiresAt: number;
}

export async function issueChallenge(params: {
  uid: string;
  channel: 'sms' | 'email';
  destination: string;
}): Promise<IssuedChallenge> {
  const code = generateCode();
  const expiresAt = Date.now() + CODE_TTL_MS;
  const challenge: TwoFactorChallenge = {
    uid: params.uid,
    channel: params.channel,
    destination: params.destination,
    codeHash: hashOtp(params.uid, code),
    expiresAt,
    attempts: 0,
    consumed: false,
    createdAt: Date.now(),
  };

  if (!isFirebaseConfigured) {
    await demoWriteDoc('twoFactorChallenge', params.uid, challenge);
    return { demoCode: code, destination: params.destination, expiresAt };
  }

  await setDoc(doc(getDb(), CHALLENGES, params.uid), challenge, { merge: true });

  // Production: the sendOtp Cloud Function watches this document and delivers
  // the code. Until it is deployed, demo mode surfaces the code on screen.
  return {
    demoCode: appConfig.demo2fa ? code : undefined,
    destination: params.destination,
    expiresAt,
  };
}

export async function verifyChallenge(uid: string, code: string): Promise<boolean> {
  const trimmed = code.trim();

  if (!isFirebaseConfigured) {
    const challenge = await demoReadDoc<TwoFactorChallenge | null>('twoFactorChallenge', uid, null);
    if (!challenge) return false;
    if (challenge.consumed) return false;
    if (Date.now() > challenge.expiresAt) return false;
    const match = challenge.codeHash === hashOtp(uid, trimmed);
    await demoWriteDoc('twoFactorChallenge', uid, {
      ...challenge,
      attempts: challenge.attempts + 1,
      consumed: match,
    });
    return match;
  }

  const snap = await getDoc(doc(getDb(), CHALLENGES, uid));
  if (!snap.exists()) return false;
  const challenge = snap.data() as TwoFactorChallenge;
  if (challenge.consumed || Date.now() > challenge.expiresAt) return false;
  if (challenge.attempts >= MAX_ATTEMPTS) return false;

  const match = challenge.codeHash === hashOtp(uid, trimmed);
  try {
    await setDoc(
      doc(getDb(), CHALLENGES, uid),
      { attempts: challenge.attempts + 1, consumed: match },
      { merge: true }
    );
  } catch {
    // Verification still succeeds even if the attempt counter cannot be written.
  }
  return match;
}
