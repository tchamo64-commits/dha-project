# Daily Health Assistant (DHA)

A cross-platform **React Native + Expo** app that calculates BMI using WHO standards and turns it into
**affordable, local, personalised nutrition and exercise advice** for users in Cameroon — with Firebase
Authentication, Firestore, Cloud Storage and a Mobile Money subscription tier.

Built from the *DHA Software Requirements Specification v1.0* and the *Clean Vitality* design system.

> **Repository layout**
> - **Repository root** — the production app described in this README (Expo SDK 58 + Expo Router).
> - **`docs/DHA-REPOSITORY-AND-ARCHITECTURE-GUIDE.pdf`** — beginner-friendly guide to the current folders, files, and app/backend architecture.
>
> **Firebase status:** **connected** to project **`dha-base`** (keys in `.env`, Spark plan) with
> `EXPO_PUBLIC_FORCE_DEMO=false`. Email/Password Auth, Firestore and `firestore.rules` are live.
> Cloud Storage requires the Blaze plan on new projects, so `EXPO_PUBLIC_STORAGE_ENABLED=false`
> disables avatar and medical document uploads gracefully. Set `EXPO_PUBLIC_FORCE_DEMO=true` to fall
> back to the local demo backend. See §2 *Enable Firebase* for setup details.

| Light | Dark |
| --- | --- |
| ![Dashboard light](docs/screenshots/02-dashboard-light.png) | ![Dashboard dark](docs/screenshots/03-dashboard-dark.png) |

| Advice | Onboarding | Premium |
| --- | --- | --- |
| ![Advice](docs/screenshots/04-advice.png) | ![Onboarding](docs/screenshots/07-onboarding-metrics.png) | ![Subscription](docs/screenshots/06-subscription.png) |

| Two-factor | Profile | Welcome |
| --- | --- | --- |
| ![2FA](docs/screenshots/08-two-factor.png) | ![Profile](docs/screenshots/05-profile.png) | ![Welcome](docs/screenshots/01-welcome.png) |

---

## 1. What is implemented

| Requirement | Where |
| --- | --- |
| FR-001 / FR-002 — register + login (email/password) | `src/app/(auth)/register.tsx`, `login.tsx`, `src/services/auth.service.ts` |
| FR-003 / NF-006 — two-factor authentication | `src/app/(auth)/verify-2fa.tsx`, `src/services/twoFactor.service.ts` |
| FR-004 — persistent session + idle timeout | `src/services/firebase.ts` (AsyncStorage persistence), `src/context/AuthContext.tsx` |
| FR-005 — password recovery | `src/app/(auth)/forgot-password.tsx` |
| FR-006 … FR-010 — age/height/weight validation, BMI, WHO class | `src/utils/validation.ts`, `src/utils/bmi.ts`, `src/app/onboarding/health.tsx` |
| FR-011 … FR-013 — medical ancestry, checkboxes, custom conditions | `src/app/onboarding/medical.tsx`, `src/constants/conditions.ts` |
| FR-014 … FR-017 — region + income → affordability filter | `src/app/onboarding/location.tsx`, `src/constants/locations.ts`, `src/services/adviceEngine.ts` |
| FR-018 … FR-021 — feeding & exercise advice | `src/services/adviceEngine.ts`, `src/data/foods.ts`, `src/data/exercises.ts` |
| FR-022 … FR-026 — monthly/annual subscription, Mobile Money, gating | `src/app/subscription.tsx`, `src/services/subscription.service.ts`, `src/constants/plans.ts` |
| FR-027 / FR-028 — BMI + advice history | `src/app/(tabs)/history.tsx`, `src/app/log-weight.tsx` |
| NF-009/010 — accessible, 44×44 targets, clear errors | `src/components/ui/*`, `src/utils/errors.ts` |
| NF-011 — English UI, ready for FR | strings centralised in constants/components |
| NF-013/014/015 — offline read + sync | `src/services/cache.ts` (AsyncStorage cache of profile, health, advice, history) |
| GUI-001 … GUI-008 — screen set and Clean Vitality palette | `src/app/**`, `src/constants/theme.ts` |
| NF-005 — password hashing | delegated to Firebase Auth (scrypt/rounds managed by Google — stronger than local bcrypt) |
| NF-007/008 — private data | `firestore.rules`, `storage.rules` (owner-only access) |

### Product highlights

- **BMI ring + WHO classification** with healthy weight range and "kg to lose/gain".
- **Advice engine** (`src/services/adviceEngine.ts`) scores 42 local foods and 21 exercises against BMI
  category, medical history, age, region and income tier, then writes an immutable record to `advice/`.
  It is deterministic and labelled *Rule-based* in the UI; `aiGenerated` flips to `true` when you plug in
  a Cloud Function/LLM instead.
- **Affordability guard (FR-017)** — a *Budget* user is never shown a tier-2/3 food; a
  *Comfortable* user sees everything. Thresholds per currency: `src/constants/locations.ts`.
- **Condition-aware safety** — hypertension ⇒ low-salt copy and no smoked-fish suggestions; heart
  disease ⇒ high-intensity exercise excluded; surgery/pregnancy ⇒ low-intensity only; allergies ⇒
  shellfish/dairy filtered out; plus a disclaimer on every advice bundle.
- **Premium gating** — free users get 3 foods, 2 exercises, 5 BMI entries; premium unlocks a 7-day
  meal plan, 10 foods, 6 exercises, full history and report export.
- **Offline mode** — everything you have already loaded stays readable without a connection.
- **Light + dark** Clean Vitality themes, switched from Settings and persisted per user.

---

## 2. Quick start

### Option A — run immediately in demo mode (no Firebase needed)

```bash
git clone https://github.com/tchamo64-commits/dha-project.git
cd dha-project
npm install --legacy-peer-deps
npx expo start
```

Scan the QR code with **Expo Go** (Android/iOS) or press `w` for the browser.

Without Firebase keys the app runs on a **local demo backend** (AsyncStorage): accounts, health data,
advice, history and subscriptions all work and survive reloads. The welcome screen shows a
*Demo mode* badge, and the 2FA code is displayed on screen instead of being sent. This is the fastest
way to demo the project.

### Option B — switch from demo mode to your real Firebase project

The keys for project **`dha-base`** are already in `.env`; nothing to paste. Enable these in the
**Firebase console** (left sidebar: *Security* / *Databases & Storage*, or *Search for products*):

| # | Console location | Action |
| - | - | - |
| 1 | **Authentication → Get started → Sign-in method** | Enable **Email/Password** (leave "Email link" off) |
| 2 | **Firestore Database → Create database** | Choose a location (e.g. `eur3` / `nam5`) and *Production mode* |
| 3 (optional, Blaze only) | **Storage → Get started** | New projects require upgrading to Blaze (billing); on Spark, leave `EXPO_PUBLIC_STORAGE_ENABLED=false` |

Then publish the security rules — **required**, because the console defaults deny every read/write.
Either paste `firestore.rules` into **Firestore → Rules → Publish** and add the two composite indexes
from `firestore.indexes.json` under **Firestore → Indexes → Composite**, or use the CLI:

```bash
npm install -g firebase-tools
firebase login
firebase use dha-base
firebase deploy --only firestore:rules,firestore:indexes
# add storage:rules too if you upgraded to Blaze and enabled Storage
```

Finally flip the switch and restart Expo:

```dotenv
# .env
EXPO_PUBLIC_FORCE_DEMO=false
```

```bash
npx expo start -c
```

The welcome-screen badge changes from *Demo mode* to *Connected to Firebase*, and accounts,
health data, advice and subscriptions start persisting in Firestore. Profile photo / medical document
uploads require Storage (Blaze).

> Until steps 1–2 and the rules are done, `EXPO_PUBLIC_FORCE_DEMO=true` keeps the app fully usable on the local
> backend so a live demo can never fail on a misconfigured project.

> `.env` is git-ignored. `EXPO_PUBLIC_*` values are client identifiers, not secrets — access control
> comes from `firestore.rules` / `storage.rules`.

### Option C — native build (needed for the real Firebase phone/SMS stack)

```bash
npx expo prebuild            # generates ios/ + android/
# add android/app/google-services.json and ios/…/GoogleService-Info.plist from the console
npx expo run:android         # or: npx expo run:ios  (macOS)
```

---

## 3. Scripts

| Command | Purpose |
| --- | --- |
| `npm start` / `npx expo start` | Start the dev server (Expo Go, emulator or web) |
| `npm run android` / `npm run ios` / `npm run web` | Start on a specific target |
| `npm run typecheck` | `tsc --noEmit` — the project is strict-mode clean |
| `npx expo export --platform android` | Produce a production JS bundle |
| `firebase deploy --only firestore:rules,storage:rules` | Push security rules |
| `cd functions && npm install && npm run deploy` | Deploy the optional Cloud Functions |

---

## 4. Project structure

```
dha-project/
├── app.json                  Expo config (name, scheme, permissions, splash)
├── .env.example              copy → .env and fill in Firebase keys
├── firebase.json             emulators, rules, functions wiring
├── firestore.rules           owner-only access + premium lock
├── firestore.indexes.json    advice + bmiHistory composite indexes
├── storage.rules             avatars & medical documents
├── functions/                optional Cloud Functions (OTP, MoMo, webhook)
└── src/
    ├── app/                  Expo Router routes (file = screen)
    │   ├── _layout.tsx       providers + splash + stack
    │   ├── index.tsx         auth/onboarding gate
    │   ├── (auth)/           welcome, login, register, forgot-password, verify-2fa
    │   ├── onboarding/       health → medical → location → result (shared draft context)
    │   ├── (tabs)/           index (Today), advice, history, profile
    │   ├── log-weight.tsx    quick weigh-in
    │   ├── subscription.tsx  plans + Mobile Money
    │   └── settings.tsx      theme, 2FA, password, export, delete account
    ├── components/
    │   ├── ui/              Button, Input, Card, Chip/Badge, ProgressRing, ListRow, …
    │   └── health/          BmiGauge, BmiChart, MetricTile, ConditionCard
    ├── constants/           theme tokens, conditions, regions/currencies, plans, env
    ├── context/             AuthContext, ThemeContext
    ├── data/                foods.ts (42 items), exercises.ts (21 items)
    ├── services/            firebase, auth, user, health, advice(+engine), subscription, storage, twoFactor, cache, demoBackend
    ├── types/               domain models (mirror the SRS schema)
    └── utils/               bmi, validation, format, errors, dialogs
```

---

## 5. Data model (Firestore)

Field names match SRS §6.1.

| Path | Contents |
| --- | --- |
| `users/{uid}` | `userId, name, email, photoURL, createdAt, subscriptionStatus, twoFactorEnabled, onboardingComplete, role, preferences{theme,language,notificationsEnabled}` |
| `users/{uid}/bmiHistory/{id}` | `userId, bmi, weight, height, bmiClassification, recordedAt` (FR-027) |
| `healthData/{uid}` | `age, height, weight, bmi, bmiClassification, medicalHistory{conditions[],customConditions[],familyHistory}, incomeLevel{amount,currency,tier}, location{region,city}, goal, activityLevel, lastUpdated` |
| `advice/{adviceId}` | `userId, bmiCategory, bmi, medicalConditions[], feedingAdvice[], exerciseAdvice[], aiGenerated, incomeTier, region, foodSuggestions[], exerciseSuggestions[], createdAt` (immutable) |
| `subscriptions/{uid}` | `planType, status, startDate, endDate, paymentStatus, provider, reference, amount, currency, autoRenew` |
| `twoFactorChallenges/{uid}` | `codeHash, channel, destination, expiresAt, attempts, consumed` |

Validation limits live in `src/utils/validation.ts` (age 18–120, height 50–250 cm, weight 30–300 kg,
BMI to 1 decimal, positive income).

---

## 6. Notes on the three "hard" requirements

### 2FA (FR-003)

- Codes are 6 digits, hashed (`uid:code` salted djb2), valid **5 minutes**, **5 attempts**, single-use.
- With `EXPO_PUBLIC_DEMO_2FA=true` (default) or with no Firebase config, the code is shown on the
  verify screen so the flow can be demonstrated without an SMS gateway.
- Production path: deploy `functions/deliverOtp` to send the code by SendGrid (email) or your SMS
  provider, then lock the collection down (`firestore.rules` → deny client access to
  `twoFactorChallenges`) and verify through the `verifyOtp` callable.
- For operator-grade **SMS** 2FA, enable Firebase Identity Platform multi-factor or
  `signInWithPhoneNumber` — both need a development build (`expo prebuild`), not Expo Go.

### Mobile Money (FR-023)

- The app opens a **pending** subscription request and shows the operator USSD hint
  (MTN `*126#`, Orange `#150*47#`).
- `firestore.rules` forbids a client from marking a subscription `paid` — the upgrade must come from
  the `momoWebhook` function after the provider confirms collection.
- Replace the demo "I have approved the payment" button with the provider webhook in production;
  `functions/createMomoCharge` is a working Campay skeleton.

### Offline (NF-013/014/015)

Firestore's IndexedDB persistence is unavailable in React Native, so `src/services/cache.ts` mirrors
the last known profile, health data, advice, history and subscription into AsyncStorage. Services
read the network first and fall back to the cache on `unavailable`; writes are cached immediately and
pushed again when the connection returns.

---

## 7. Design system compliance

`src/constants/theme.ts` holds the Clean Vitality tokens exactly as specified:

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#F7FAF9` | `#0F1715` |
| Card | `#FFFFFF` | `#182421` |
| Primary (health) | `#10B981` | `#34D399` |
| Secondary (sport) | `#F97316` | `#FB923C` |
| Accent (hydration/nutrition) | `#0EA5E9` | `#38BDF8` |
| Primary text | `#0F172A` | `#F1F5F9` |

Cards use radius 16–22, metrics use tabular numerals, every interactive element is at least 44×44, and
colour-coding follows the guide: emerald = health/BMI, orange = exercise/premium, sky = food/hydration.

---

## 8. Manual test checklist

1. Register → 2FA code screen appears after signing in again with 2FA on (FR-003).
2. Enter age `17` → blocked with "at least 18"; height `20` → blocked; weight `500` → blocked.
3. Complete onboarding with height 172/weight 82 → BMI **27.7 · Overweight** (FR-009/010).
4. Select *Diabetes* + *Hypertension* → advice copy mentions low-glycaemic staples and salt limits.
5. Set income to 45 000 XAF → tier *Budget*; only tier-1 foods offered (FR-016/017).
6. Switch region to *Far North* → millet/sorghum/moringa suggestions replace highland staples.
7. Log weight 79.5 kg → dashboard updates, history chart draws the WHO band (FR-027).
8. Subscribe → *Premium active*; 7-day plan unlocks; tab shows Premium badge (FR-025).
9. Toggle Settings → Dark → whole app re-themes instantly and survives restart.
10. Turn off Wi-Fi → reload → previously loaded advice is still readable (NF-014).

---

## 9. Roadmap / known limitations

- Push notifications (FCM) are wired in `app.json` prerequisites but not yet surfaced in the UI.
- `jest`/Detox test suites are not included; verification so far is a scripted end-to-end browser run
  of every screen plus `tsc --noEmit`.
- In-app language switching is English-only; the copy is structured for extraction.
- Report "export" uses the OS share sheet (CSV text). A server-rendered PDF would need a function.
- `functions/` is a production-oriented skeleton: it compiles against `firebase-functions` v6 but has
  not been deployed against a live Mobile Money account.

---

## 10. License

Educational project. See `LICENSE`.
