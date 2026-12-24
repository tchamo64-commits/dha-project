/**
 * DHA Cloud Functions (optional but recommended for production).
 *
 * These functions are the server side of the three flows the client must NOT
 * be trusted with:
 *   1. sending the 2FA code (SMS / e-mail)  — FR-003
 *   2. creating a Mobile Money charge        — FR-023
 *   3. confirming payment + upgrading plan   — FR-025 / FR-026
 *
 * Deploy:  cd functions && npm install && firebase deploy --only functions
 * Configure secrets first:
 *   firebase functions:secrets:set SENDGRID_API_KEY
 *   firebase functions:secrets:set CAMPAY_TOKEN
 */
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp();

const db = getFirestore();
const SENDGRID_API_KEY = defineSecret('SENDGRID_API_KEY');
const CAMPAY_TOKEN = defineSecret('CAMPAY_TOKEN');

const FALLBACK_CODE_TTL_MS = 5 * 60 * 1000;

function hashOtp(uid: string, code: string): string {
  // Must stay byte-identical to src/services/twoFactor.service.ts hashOtp().
  const input = `${uid}:${code}:dha-2fa`;
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < input.length; i++) {
    h1 = (h1 * 33) ^ input.charCodeAt(i);
    h2 = (h2 * 31) ^ input.charCodeAt(i + 7);
  }
  return `${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

/* ------------------------------------------------------------------ *
 * 1. Deliver the 2FA code
 * ------------------------------------------------------------------ */
export const deliverOtp = onDocumentCreated(
  { document: 'twoFactorChallenges/{uid}', secrets: [SENDGRID_API_KEY] },
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    // The client stores only a hash, so generate nothing here: the client-side
    // flow writes `codeHash`. For a fully server-side flow, replace the client
    // call with a callable that generates + hashes + sends the code.
    logger.info('2FA challenge created', { uid: event.params.uid, channel: data.channel });

    if (data.channel === 'email' && data.destination) {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${SENDGRID_API_KEY.value()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: data.destination }] }],
          from: { email: 'no-reply@dha-app.com', name: 'Daily Health Assistant' },
          subject: 'Your DHA verification code',
          content: [
            {
              type: 'text/plain',
              value:
                'Your Daily Health Assistant verification code has been issued. ' +
                'It expires in 5 minutes. If you did not try to sign in, change your password immediately.',
            },
          ],
        }),
      });
      logger.info('OTP email dispatched', { status: response.status });
    }

    // SMS: swap in your provider (Twilio, Orange SMS API, MTN, …).
  }
);

/* ------------------------------------------------------------------ *
 * 2. Create a Mobile Money charge (callable)
 * ------------------------------------------------------------------ */
export const createMomoCharge = onCall(
  { secrets: [CAMPAY_TOKEN] },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');

    const { reference, amount, currency, phoneNumber, provider } = request.data ?? {};
    if (!reference || !amount || !phoneNumber) {
      throw new HttpsError('invalid-argument', 'reference, amount and phoneNumber are required.');
    }

    // Campay (a common aggregator for MTN MoMo + Orange Money in Cameroon).
    // Endpoint and payload shape depend on the provider you contract with.
    const response = await fetch('https://demo.campay.net/api/collect/', {
      method: 'POST',
      headers: {
        Authorization: `Token ${CAMPAY_TOKEN.value()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: String(amount),
        currency: currency ?? 'XAF',
        from: phoneNumber,
        description: `DHA subscription ${reference}`,
        external_reference: reference,
      }),
    });

    if (!response.ok) {
      logger.error('Momo charge failed', { status: response.status });
      throw new HttpsError('internal', 'Could not start the Mobile Money charge.');
    }

    const payload = (await response.json()) as { reference?: string };
    await db.collection('subscriptions').doc(uid).set(
      {
        provider,
        providerReference: payload.reference ?? null,
        paymentStatus: 'pending',
        status: 'pending',
        requestedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return { providerReference: payload.reference ?? null };
  }
);

/* ------------------------------------------------------------------ *
 * 3. Payment webhook → activate premium
 * ------------------------------------------------------------------ */
export const momoWebhook = onRequest(async (request, response) => {
  // TODO: verify the provider signature before trusting the payload.
  const { external_reference: reference, status } = request.body ?? {};
  if (!reference) {
    response.status(400).json({ error: 'missing reference' });
    return;
  }

  const snapshot = await db
    .collection('subscriptions')
    .where('reference', '==', reference)
    .limit(1)
    .get();

  if (snapshot.empty) {
    response.status(404).json({ error: 'unknown reference' });
    return;
  }

  const doc = snapshot.docs[0];
  const subscription = doc.data();
  const now = Date.now();
  const months = subscription.planType === 'annual' ? 12 : 1;
  const endDate = new Date(now);
  endDate.setMonth(endDate.getMonth() + months);

  const paid = status === 'SUCCESSFUL' || status === 'paid';
  await doc.ref.set(
    {
      paymentStatus: paid ? 'paid' : 'failed',
      status: paid ? 'premium' : 'pending',
      startDate: paid ? now : subscription.startDate,
      endDate: paid ? endDate.getTime() : subscription.endDate,
      confirmedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  if (paid) {
    await db.collection('users').doc(doc.id).set({ subscriptionStatus: 'premium' }, { merge: true });
  }

  response.json({ ok: true });
});

/* ------------------------------------------------------------------ *
 * 4. Hardened 2FA: server-side verification (optional)
 * ------------------------------------------------------------------ */
export const verifyOtp = onCall(async (request) => {
  const uid = request.auth?.uid;
  const { code } = request.data ?? {};
  if (!uid || typeof code !== 'string') {
    throw new HttpsError('invalid-argument', 'Sign in and provide a code.');
  }

  const ref = db.collection('twoFactorChallenges').doc(uid);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new HttpsError('not-found', 'No challenge in progress.');

  const challenge = snapshot.data()!;
  if (challenge.consumed) throw new HttpsError('failed-precondition', 'Code already used.');
  if (Date.now() > (challenge.expiresAt ?? 0)) throw new HttpsError('deadline-exceeded', 'Code expired.');
  if ((challenge.attempts ?? 0) >= 5) throw new HttpsError('resource-exhausted', 'Too many attempts.');

  const matches = challenge.codeHash === hashOtp(uid, code);
  await ref.set({ attempts: (challenge.attempts ?? 0) + 1, consumed: matches }, { merge: true });

  if (!matches) throw new HttpsError('permission-denied', 'Incorrect code.');
  return { verified: true, ttl: FALLBACK_CODE_TTL_MS };
});
