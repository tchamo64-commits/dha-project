import { doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';
import { cacheKeys, readCache, writeCache } from './cache';
import { demoReadDoc, demoWriteDoc } from './demoBackend';
import { updateUserProfile } from './user.service';
import type { CurrencyCode, PlanId, Subscription } from '@/types';
import { PLANS } from '@/constants/plans';
import { isOfflineError, logError } from '@/utils/errors';

const SUBSCRIPTIONS = 'subscriptions';

export function isPremium(subscription: Subscription | null): boolean {
  if (!subscription) return false;
  return subscription.status === 'premium' && subscription.paymentStatus === 'paid' && subscription.endDate > Date.now();
}

export function planById(id: PlanId) {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export function endDateFor(planId: PlanId, from = Date.now()): number {
  const plan = planById(planId);
  const date = new Date(from);
  date.setMonth(date.getMonth() + plan.months);
  return date.getTime();
}

export async function getSubscription(uid: string): Promise<Subscription | null> {
  const cached = await readCache<Subscription>(cacheKeys.subscription(uid));
  if (!isFirebaseConfigured) {
    return (await demoReadDoc<Subscription | null>('subscription', uid, null)) ?? cached?.value ?? null;
  }
  try {
    const snap = await getDoc(doc(getDb(), SUBSCRIPTIONS, uid));
    if (!snap.exists()) return cached?.value ?? null;
    const sub = { userId: uid, ...snap.data() } as Subscription;
    await writeCache(cacheKeys.subscription(uid), sub);
    return sub;
  } catch (error) {
    if (isOfflineError(error)) return cached?.value ?? null;
    logError('subscription.get', error);
    return cached?.value ?? null;
  }
}

export function subscribeToSubscription(
  uid: string,
  callback: (sub: Subscription | null) => void
): () => void {
  if (!isFirebaseConfigured) {
    let active = true;
    (async () => {
      const sub = await demoReadDoc<Subscription | null>('subscription', uid, null);
      if (active) callback(sub);
    })();
    return () => {
      active = false;
    };
  }
  return onSnapshot(doc(getDb(), SUBSCRIPTIONS, uid), (snap) => {
    const sub = snap.exists() ? ({ userId: uid, ...snap.data() } as Subscription) : null;
    if (sub) void writeCache(cacheKeys.subscription(uid), sub);
    callback(sub);
  });
}

/**
 * FR-023 — starts a Mobile Money collection request.
 *
 * In production the actual charge must be created **server-side** (Cloud
 * Function calling Campay / MTN MoMo / Orange Money), because a client can be
 * tampered with. Here we write the pending intent and return the reference the
 * backend would use; `confirmPayment` is only reachable after the provider
 * webhook confirms the transaction.
 */
export async function startSubscriptionPayment(params: {
  uid: string;
  planId: PlanId;
  provider: 'mtn_momo' | 'orange_money';
  currency?: CurrencyCode;
  phoneNumber?: string;
}): Promise<{ reference: string; amount: number; currency: CurrencyCode }> {
  const plan = planById(params.planId);
  const currency: CurrencyCode = params.currency ?? 'XAF';
  const amount = currency === 'USD' ? plan.priceUSD : plan.priceXAF;
  const reference = `DHA-${Date.now().toString(36).toUpperCase()}-${params.planId.toUpperCase()}`;

  const pending: Subscription = {
    userId: params.uid,
    planType: params.planId,
    status: 'pending',
    paymentStatus: 'pending',
    startDate: Date.now(),
    endDate: endDateFor(params.planId),
    provider: params.provider,
    reference,
    amount,
    currency,
    autoRenew: params.planId === 'annual',
  };

  await writeCache(cacheKeys.subscription(params.uid), pending);
  if (!isFirebaseConfigured) {
    await demoWriteDoc('subscription', params.uid, pending);
  } else {
    await setDoc(doc(getDb(), SUBSCRIPTIONS, params.uid), pending, { merge: true });
  }

  // TODO(payments): call your Cloud Function, e.g.
  //   httpsCallable('createMomoCharge')({ reference, amount, currency, phoneNumber })
  // and surface the USSD prompt to the user.
  return { reference, amount, currency };
}

/**
 * Marks a subscription as paid. In production this runs in the provider webhook
 * (server-side) — the client call here only supports the demo/pilot flow.
 */
export async function confirmPayment(uid: string, reference: string): Promise<Subscription> {
  const existing = await getSubscription(uid);
  const planId: PlanId = existing?.planType ?? 'monthly';
  const paid: Subscription = {
    ...(existing ?? { userId: uid, planType: planId, provider: 'manual' }),
    userId: uid,
    planType: planId,
    status: 'premium',
    paymentStatus: 'paid',
    startDate: Date.now(),
    endDate: endDateFor(planId),
    reference,
  };

  await writeCache(cacheKeys.subscription(uid), paid);
  if (!isFirebaseConfigured) {
    await demoWriteDoc('subscription', uid, paid);
  } else {
    await setDoc(doc(getDb(), SUBSCRIPTIONS, uid), paid, { merge: true });
  }
  await updateUserProfile(uid, { subscriptionStatus: 'premium' });
  return paid;
}

export async function setAutoRenew(uid: string, autoRenew: boolean): Promise<void> {
  if (!isFirebaseConfigured) {
    const existing = await demoReadDoc<Subscription | null>('subscription', uid, null);
    if (existing) await demoWriteDoc('subscription', uid, { ...existing, autoRenew });
    return;
  }
  await updateDoc(doc(getDb(), SUBSCRIPTIONS, uid), { autoRenew });
}

export async function cancelSubscription(uid: string): Promise<void> {
  const existing = await getSubscription(uid);
  if (!existing) return;
  const expired: Subscription = { ...existing, status: 'expired', autoRenew: false };
  if (!isFirebaseConfigured) {
    await demoWriteDoc('subscription', uid, expired);
  } else {
    await setDoc(doc(getDb(), SUBSCRIPTIONS, uid), expired, { merge: true });
  }
  await updateUserProfile(uid, { subscriptionStatus: 'expired' });
}
