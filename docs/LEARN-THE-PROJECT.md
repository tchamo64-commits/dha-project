# Learn the DHA Project — From React Native Beginner to Frontend Customiser

**Audience:** you, new to React Native, owning this codebase.
**Goal:** understand how the whole app fits together, then personalise the frontend yourself without breaking the logic or the Firebase connection.
**Live state:** connected to Firebase project `dha-base` (Spark: Auth + Firestore), demo backend kept as a safety net (`EXPO_PUBLIC_FORCE_DEMO`), Cloud Storage disabled on Spark (`EXPO_PUBLIC_STORAGE_ENABLED=false`).

---

## 1. Mind map — the whole project at a glance

Paste this into any Mermaid viewer (VS Code *Markdown Preview Mermaid Support*, or mermaid.live) to see it visually.

```mermaid
mindmap
  root((DHA · Daily Health Assistant))
    Navigation · Expo Router
      src/app/_layout.tsx : providers + root Stack
      src/app/index.tsx : auth / onboarding gate
      auth group : welcome, login, register, forgot-password, verify-2fa
      onboarding group : health, medical, location, result
      tabs group : Today, Advice, History, Profile
      extra routes : log-weight, subscription, settings
    State · React Context
      AuthContext : user, profile, health, subscription, 2FA, idle timeout
      ThemeContext : light dark system, persisted
      OnboardingLayout : shared draft across 4 screens
    Frontend · YOUR PLAYGROUND
      constants/theme.ts : palette, spacing, radius, typography, BMI colours
      components/ui : AppText, Button, Input, Card, Chip, Screen, ProgressRing
      components/health : BmiGauge, BmiChart, MetricTile, ConditionCard
      constants/conditions.ts, locations.ts, plans.ts : labels & data
      assets/ : icons, splash, logos
    Domain Logic · DO NOT BREAK
      utils/bmi.ts : formula + WHO classes + healthy range
      utils/validation.ts : SRS 6.2 bounds + error copy
      services/adviceEngine.ts : scoring, safety, hard affordability filter
      data/foods.ts : 42 Cameroonian foods
      data/exercises.ts : 21 exercises
    Backend · Dual by design
      constants/env.ts : hasFirebaseKeys, isFirebaseConfigured
      services/firebase.ts : Auth + Firestore + optional Storage
      services/demoBackend.ts : AsyncStorage stand-in
      services/cache.ts : offline read/write mirror
      services : auth, user, health, advice, subscription, twoFactor, storage
    Firebase Project · dha-base
      Authentication : Email/Password
      Firestore : users, healthData, advice, bmiHistory, subscriptions, 2FA
      firestore.rules : owner-only + no self-upgrade
      functions/ : OTP delivery, MoMo charge, webhook, verifyOtp (undeployed)
```

### How data moves (the main user journey)

```mermaid
flowchart LR
  A[Register / Login] --> B[AuthContext]
  B --> C{onboardingComplete?}
  C -- no --> D[health → medical → location → result]
  D --> E[validation.ts + bmi.ts]
  D --> F[adviceEngine.ts]
  F --> G[advice/ + healthData/ + bmiHistory/]
  C -- yes --> H[(tabs) Today · Advice · History · Profile]
  G --> H
  H --> I[subscription.tsx → subscriptions/uid pending]
  B -. offline fallback .-> J[cache.ts · AsyncStorage]
  G -. mirror .-> J
  J -. read when unavailable .-> H
```

---

## 2. React Native in 10 minutes (what you actually need)

React Native renders **native** Android/iOS views from JavaScript/TypeScript (and web views via `react-native-web` when you press `w`). You write **components** — functions that return UI — styled with **StyleSheet** objects that look like CSS but with camelCase keys and no units.

| Concept | What it means | Where to see it in DHA |
| --- | --- | --- |
| Component | A function returning JSX (`<View>`, `<Text>`, `<Pressable>`) | `src/components/ui/Button.tsx` |
| `View` | A box/container (like `<div>`) | everywhere |
| `Text` | Only `Text` can hold text | `src/components/ui/AppText.tsx` |
| `Pressable` | Touchable box with press states | `Button.tsx`, `Card.tsx` |
| `StyleSheet.create` | Compiled style objects; use numbers for sizes | `Card.tsx` bottom |
| `props` | Inputs to a component (`variant`, `label`, `style`) | `ButtonProps` in `Button.tsx` |
| `useState` | Local, per-screen memory | `ProfileScreen` (`busy`, `error`) |
| `useEffect` | Run side effects when something changes | `src/app/_layout.tsx` (hide splash) |
| `useContext` | Read shared app state without prop drilling | `useAppTheme()`, `useAuth()` |
| `Platform.OS` | `'ios' \| 'android' \| 'web'` for small tweaks | `(tabs)/_layout.tsx` tab height |
| Flexbox | Default layout model (`flex: 1`, `flexDirection`, `gap`) | `Screen.tsx`, `welcome.tsx` |
| Alpha alias `@/` | `@/constants/theme` = `src/constants/theme` | `tsconfig.json` paths |

**Three things that trip up beginners:**
1. **No CSS inheritance.** Text colour and font don't cascade down like in a browser — that's why every screen uses `<AppText>` instead of raw `<Text>`.
2. **Sizes are density-independent pixels**, no `px` suffix: `padding: 20`, `borderRadius: 18`.
3. **Web is a third platform.** `Alert.alert` does nothing on web (`src/utils/dialogs.ts` fixes this); icon glyphs can swallow clicks (`pointerEvents: 'none'` in `IconButton`). Test with `w` as well as Expo Go.

---

## 3. How this app is assembled (layer by layer)

### Layer 1 — Entry & navigation (`src/app/`)
**Expo Router rule: a file is a screen, a folder with `_layout.tsx` is a navigator.**
- `src/app/_layout.tsx` wraps the whole app: `SafeAreaProvider → ThemeProvider → AuthProvider → Stack`, and hides the native splash once auth finishes initialising.
- `src/app/index.tsx` is the **traffic cop**: loading spinner → `verify-2fa` if pending → `welcome` if no user → `onboarding/health` if profile incomplete → `(tabs)`.
- `(auth)/` = 5 auth screens; `onboarding/` = 4 screens sharing a draft via `OnboardingLayout`'s React Context; `(tabs)/` = 4 main tabs with Ionicons; `subscription.tsx` opens as a modal (`presentation: 'modal'`).

### Layer 2 — State (`src/context/`)
- **`ThemeContext`** owns `light | dark | system`, persists to AsyncStorage via `cache.ts`, and exposes `{ colors, mode, isDark, setPreference, toggle }`. Every screen reads `const { colors } = useAppTheme()`.
- **`AuthContext`** owns `user`, `profile`, `health`, `subscription`, `pendingTwoFactor`, `initializing`, `dataMode` (`'firebase' | 'demo'`), idle timeout, and adopts the stored theme once on load.

### Layer 3 — Design tokens & UI kit (your main target)
- `src/constants/theme.ts` — single source of truth: `palettes.light`, `palettes.dark`, `spacing`, `radius`, `typography`, `TOUCH_TARGET = 44`, `shadow()`, `categoryColor()`, `BMI_COLORS`.
- `src/components/ui/` — 12 reusable widgets (`AppText`, `Button`, `Input`, `Card`, `Chip`/`Badge`, `ProgressRing`, `SegmentedControl`, `ListRow`, `EmptyState`, `InlineAlert`, `StepIndicator`, `IconButton`, `Screen`, `ScreenHeader`).
- `src/components/health/` — domain visuals (`BmiGauge`, `BmiChart`, `MetricTile`, `ConditionCard`).

### Layer 4 — Domain logic (read to understand, don't rewrite)
- `src/utils/bmi.ts` — WHO formula and classes (< 18.5, 18.5–24.9, 25–29.9, ≥ 30), healthy weight range, gauge progress.
- `src/utils/validation.ts` — SRS bounds: age 18–120, height 50–250 cm, weight 30–300 kg, positive income, password ≥ 8 with letter+number, 6-digit OTP.
- `src/services/adviceEngine.ts` — **deterministic** scoring engine over `src/data/foods.ts` (42 foods) and `src/data/exercises.ts` (21 exercises). Hard affordability filter (FR-017): Budget → tier 1 only, Moderate → 1–2, Comfortable → 1–3. Condition safety: hypertension (low salt, no smoked fish), heart disease (no high intensity), surgery/pregnancy (low intensity), allergies (excluded). Produces headline, summary, warnings, 7-day meal plan. `aiGenerated: false` honestly.
- `src/services/advice.service.ts` — persists immutable records to `advice/` and caches them.

### Layer 5 — Backend (two paths, one switch)
`src/constants/env.ts` computes `isFirebaseConfigured = hasFirebaseKeys && !forceDemo`. **Every service branches on that one flag.** When `true`: Firebase Auth + Firestore + Storage (if `EXPO_PUBLIC_STORAGE_ENABLED=true`). When `false`: `demoBackend.ts` (AsyncStorage) and OTP shown on screen. `cache.ts` mirrors profile/health/advice/history/subscription so offline reads still work (NF-013…015).

### Layer 6 — Security & optional cloud code
`firestore.rules` and `storage.rules` enforce owner-only access, immutable advice, pending-only subscriptions, and no client self-upgrade. `functions/src/index.ts` is an undeployed skeleton (OTP email via SendGrid, Campay MoMo charge, MoMo webhook, hardened `verifyOtp`) needing Blaze + secrets.

---

## 4. How the project was built — chronological story

1. **Foundation** — Expo SDK 58 + TypeScript strict mode + Expo Router, exact native module versions from `bundledNativeModules.json` (never blind `npx expo install`). Clean Vitality tokens in `src/constants/theme.ts`.
2. **UI kit first** — built `AppText`, `Button`, `Input`, `Card`, `Screen`, etc. once, so 22 screens could be composed instead of restyled repeatedly.
3. **Auth** — Firebase Auth with AsyncStorage persistence, plus the local demo backend behind `isFirebaseConfigured` so the school demo can never fail. 2FA with hashed, expiring, single-use OTP.
4. **Onboarding + BMI** — 4 screens with a shared `OnboardingDraft` context, strict SRS validation, WHO classification and healthy weight range.
5. **Advice engine** — 42 local foods + 21 exercises with cost tiers, tags, regions and condition flags; deterministic scoring with a hard affordability filter.
6. **Main tabs** — Today (BMI gauge), Advice (feeding/exercise segments), History (chart + records), Profile (health summary, photo/documents, settings link).
7. **Subscription & extras** — plan modal, Mobile Money pending request + USSD hints, premium gating, `log-weight`, `settings` (theme, 2FA, password, export, delete account).
8. **Offline & rules** — AsyncStorage cache mirror, Firestore/Storage security rules, indexes, Cloud Functions skeleton.
9. **Verification** — `npx tsc --noEmit`, Android + web production exports, and five headless-browser flows (registration/onboarding, tabs, purchase/gating, theming, sign-out/2FA). Six real bugs were caught by *driving* the app, not just reading code — always test both backends and web.

---

## 5. Personalise the frontend yourself (the practical part)

### The golden rule
> **Change tokens and shared components first; touch individual screens only for layout/content.**
> Every screen reads `useAppTheme()` and `src/constants/theme.ts`. One edit there re-themes all 22 routes in both light and dark mode.

### Personalisation map — what to edit for what effect

| You want to change… | Edit this file | What to change |
| --- | --- | --- |
| All colours (light & dark) | `src/constants/theme.ts` | `light` / `dark` objects in `ThemeColors` |
| Card/button roundness | `src/constants/theme.ts` | `radius` (`lg: 18`, `xl: 22`) |
| Spacing rhythm | `src/constants/theme.ts` | `spacing` (`xs`…`xxl`) |
| Font sizes / weights | `src/constants/theme.ts` | `typography` variants (`display`, `h1`, `metric`, …) |
| BMI status colours | `src/constants/theme.ts` | `BMI_COLORS` |
| Shadows / elevation | `src/constants/theme.ts` | `shadow(mode)` |
| Button look & size | `src/components/ui/Button.tsx` | `background`, `foreground`, `heights`, `paddings` |
| Card look | `src/components/ui/Card.tsx` | `styles.card`, `accentBar`, `shadow` |
| Text defaults | `src/components/ui/AppText.tsx` | `toneColor`, `typography[variant]` |
| Tab bar look | `src/app/(tabs)/_layout.tsx` | `tabBarStyle`, `tabBarActiveTintColor`, icons |
| Welcome hero | `src/app/(auth)/welcome.tsx` | `PILLARS`, `styles.hero`, logo block |
| BMI ring / chart | `src/components/health/BmiGauge.tsx`, `BmiChart.tsx` | ring thickness, colours, labels |
| Advice card layout | `src/app/(tabs)/advice.tsx`, `src/components/ui/Card.tsx` | card composition, category colour |
| App name / splash / icon | `app.json`, `assets/` | `expo.name`, `expo.scheme`, images |
| Condition / region / plan labels | `src/constants/conditions.ts`, `locations.ts`, `plans.ts` | display strings |

### Recipe 1 — Change the entire colour identity (5 minutes)
In `src/constants/theme.ts`, change the semantic values in **both** `light` and `dark`. Keep the meaning of each role, not just the hex:
- `primary` = health / BMI / main buttons (Clean Vitality: emerald `#10B981` light, `#34D399` dark)
- `secondary` = sport / premium / energy (orange `#F97316`, `#FB923C`)
- `accent` = food / hydration (sky `#0EA5E9`, `#38BDF8`)
- `background` / `card` / `text` must keep strong contrast in **both** modes (aim for dark text on light background, light text on dark background).

Example — a "Warm Earth" identity (both palettes):
```ts
const light: ThemeColors = {
  ...,
  background: '#FAF7F2',
  card: '#FFFFFF',
  primary: '#0F766E',   // teal, dark enough for white text
  primarySoft: '#CCFBF1',
  secondary: '#C2410C', // burnt orange
  accent: '#0369A1',
  text: '#1C1917',
  ...
};

const dark: ThemeColors = {
  ...,
  background: '#141210',
  card: '#211D19',
  primary: '#2DD4BF',
  secondary: '#FB923C',
  accent: '#38BDF8',
  text: '#F5F5F4',
  ...
};
```
`onPrimary` is the text colour drawn on primary buttons — keep it white on dark primaries and dark on bright primaries.

### Recipe 2 — Rounder / softer cards
```ts
export const radius = {
  sm: 12,
  md: 16,
  lg: 24,   // was 18 — every Card uses radius.lg
  xl: 28,   // was 22
  pill: 999,
} as const;
```
The Clean Vitality guide recommends 16–20; going beyond is a deliberate style choice, just stay consistent.

### Recipe 3 — Bigger, friendlier typography
Edit `typography` in `src/constants/theme.ts`. Because `AppText` applies `typography[variant]` to every text in the app, changing `body.fontSize` from 15 to 16 updates every screen at once. `metric` uses `fontVariant: ['tabular-nums']` — **keep that** so BMI numbers don't jitter when they change.

### Recipe 4 — Reorder or rename tabs
In `src/app/(tabs)/_layout.tsx`, change the `title` and `tabBarIcon` of each `<Tabs.Screen>` (Ionicons names from `@expo/vector-icons`). The file names in `(tabs)/` are the routes; `name="index"` is the first tab.

### Recipe 5 — Add a new screen safely
1. Create `src/app/my-screen.tsx` exporting a default component:
```tsx
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/context/ThemeContext';

export default function MyScreen() {
  const { colors } = useAppTheme();
  return (
    <Screen>
      <AppText variant="h1">My screen</AppText>
      <AppText tone="muted">Uses {colors.primary} automatically.</AppText>
    </Screen>
  );
}
```
2. Navigate to it with `router.push('/my-screen')` from an existing screen.
3. If it needs a header or animation, register it in `src/app/_layout.tsx`'s `<Stack>`.

### Recipe 6 — Change the welcome screen
`src/app/(auth)/welcome.tsx` holds `PILLARS` (the 3 feature blocks) and the hero layout. Change the icon/title/body strings there; use `colors.primarySoft` / `secondarySoft` / `accentSoft` for category colour-coding (emerald = health, orange = sport/premium, sky = food/hydration).

### Guardrails — don't break the project while styling
- **Never hardcode hex colours in screens** — use `colors.*` from `useAppTheme()`, or Light/Dark will break.
- **Touch targets ≥ 44×44 with an `accessibilityLabel`** (NF-010). `Button`, `IconButton` and `TOUCH_TARGET` already enforce this; don't shrink them.
- **Don't edit `src/services/*` or `src/utils/bmi.ts`** for visual changes — that's where Firebase, offline sync, validation and the affordability filter live.
- **Keep both backends working.** Any UI change must look right with `EXPO_PUBLIC_FORCE_DEMO=true` *and* `false`.
- **Don't run `npx expo install` casually** — versions are pinned to Expo SDK 58's `bundledNativeModules.json`.
- **Don't delete `dha-app/`** — it's your earlier draft, kept for your report.
- **Verify after every change:** `npm run typecheck`, then `npx expo start -c` and check both Android/Expo Go (`w` for web) in light **and** dark mode.

---

## 6. Seven-day practice plan (learn by doing)

| Day | Task | Files | What you'll learn |
| --- | --- | --- | --- |
| 1 | Change the accent/primary palette in both modes; add a new `brand` colour to `ThemeColors` | `theme.ts`, `ThemeContext.tsx` | Tokens, TypeScript interfaces, dark mode |
| 2 | Restyle `Button` variants and `Card` radius/shadow | `components/ui/Button.tsx`, `Card.tsx`, `theme.ts` | Reusable components, `StyleSheet`, props |
| 3 | Rewrite the Welcome hero copy and pillar icons; reorder tabs | `(auth)/welcome.tsx`, `(tabs)/_layout.tsx` | Screens, Ionicons, navigation options |
| 4 | Change BMI gauge thickness and label placement | `components/health/BmiGauge.tsx` | `react-native-svg`, props-driven visuals |
| 5 | Add a "Motivation" card to Today showing kg-to-healthy-range | `(tabs)/index.tsx`, `utils/bmi.ts` | Reading context state, composing cards |
| 6 | Add a filter chip row on Advice (e.g. "Under my budget") | `(tabs)/advice.tsx`, `components/ui/Chip.tsx` | `useState`, conditional rendering |
| 7 | Add a new Settings row for a personal preference, persisted | `src/app/settings.tsx`, `services/cache.ts` | State + persistence |

For each day: make the edit → `npm run typecheck` → `npx expo start -c` → check light + dark + web → take a screenshot for your report.

---

## 7. Quick file dictionary

| Path | In one line |
| --- | --- |
| `app.json` | Expo app identity, icons, splash, permissions |
| `.env` | Firebase client keys + `FORCE_DEMO`, `STORAGE_ENABLED`, `DEMO_2FA` |
| `src/constants/env.ts` | Turns `.env` into typed config and `isFirebaseConfigured` |
| `src/constants/theme.ts` | All colours, spacing, radius, typography, touch target |
| `src/context/ThemeContext.tsx` | Light/dark/system state + persistence |
| `src/context/AuthContext.tsx` | Session, profile, health, subscription, 2FA, idle timeout |
| `src/app/_layout.tsx` | Root providers + stack + splash |
| `src/app/index.tsx` | Decides which screen group to show |
| `src/services/firebase.ts` | Firebase app/Auth/Firestore/Storage init |
| `src/services/demoBackend.ts` | Local AsyncStorage stand-in for Firebase |
| `src/services/cache.ts` | Offline read-through/write-through cache |
| `src/services/adviceEngine.ts` | The domain brain: scoring + safety + affordability |
| `firestore.rules`, `storage.rules` | Who may read/write what in Firebase |
| `functions/src/index.ts` | Undeployed Cloud Functions skeleton |
