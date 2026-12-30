# DHA Repository and Architecture Guide

## A beginner's map of the whole Daily Health Assistant

**Who this is for:** people who are new to programming, React Native, TypeScript, and databases.

**What it covers:** the current repository's folders and files, how the app's parts call one another, and how data travels between the app, local storage, Firebase, and optional server functions.

**Important:** this guide describes the files in the repository at the time it was prepared. Code is the final authority if a description here and the implementation disagree. Do not copy private values from `.env` into this document or commit them.

---

## 1. First, the simplest picture

DHA is a mobile app that can also run in a web browser. The app asks about a person's health, calculates BMI, and suggests local foods and exercises. Its parts have different jobs:

```text
Person using DHA
    |
    v
Screens in src/app/
    | read and update
    v
Shared state in src/context/
    | calls
    v
Services in src/services/
    | choose one data destination
    +--------------------------+
    |                          |
    v                          v
Firebase services          Local AsyncStorage
Auth / Firestore /          demo data and offline
optional Storage            cache on the device
    |
    v
Optional trusted server code in functions/
```

The screen is the part a person sees. A service is a helper that performs a job such as saving a health profile. A database keeps data after an app closes. Firebase is a set of hosted services: Authentication manages accounts, Firestore stores structured documents, and Cloud Storage stores files. AsyncStorage is a small key-value store on the device.

The code does not send every task through a server function. Most current app operations call Firebase directly through the Firebase client SDK and are constrained by Firestore rules. The `functions/` directory is a separate server-side project for selected operations, especially payment and verification work.

---

## 2. How to read paths and file endings

Paths in this guide are relative to the repository root: for example, `src/app/index.tsx` means “open the `src` folder, then `app`, then `index.tsx`.”

- `.ts` is TypeScript code without JSX interface markup.
- `.tsx` is TypeScript code that can also describe a user interface using JSX tags.
- `.json` is structured configuration or data.
- `.rules` is Firebase's language for deciding which requests are permitted.
- `.md` is Markdown, a plain-text format for documentation.
- `.png`, `.gif`, and `.mp4` are image or video assets.

The `@/` at the start of many imports is a shortcut for `src/`. For example, `@/utils/bmi` points to `src/utils/bmi.ts`. The shortcut is configured in `tsconfig.json`.

---

## 3. Top-level repository map

| Folder or file | Plain-language purpose |
| --- | --- |
| `.git/` | Git's hidden history and version-control metadata. Do not hand-edit it. |
| `.env` | Local configuration values. It is private/local and must not be shared or committed. |
| `.env.example` | Safe template showing which environment variable names a developer may need to configure. It should not contain working secrets. |
| `.gitattributes` | Tells Git how to handle selected file types, such as line endings. |
| `.gitignore` | Lists generated, local, or sensitive files Git should not include in commits. |
| `app.json` | Expo identity and native-app settings: app name, icons, splash, permissions, and plugins. |
| `assets/` | Images and media used by Expo or the app. |
| `DHA-Page-by-Page-Reference.pdf` | Earlier companion document describing screens. It represents an earlier snapshot; use the new architecture guide for the current repository map. |
| `DHA-React-Native-and-Firebase-Course.pdf` | Earlier learning course PDF. Some details may describe an earlier snapshot. |
| `README.md` | Main project overview, setup instructions, implemented features, and high-level structure. Check statements about configuration against the current local setup. |
| `docs/` | Human-written project guides, screenshots, and setup instructions. |
| `figma-plugin/` | A small plugin project for using DHA design assets/tokens in Figma. It is separate from the mobile app runtime. |
| `firebase.json` | Firebase CLI instructions for rules, indexes, Cloud Functions, emulators, and hosting. |
| `firestore.indexes.json` | Firestore composite index definitions needed by particular queries. |
| `firestore.rules` | Server-enforced access rules for Firestore documents. |
| `functions/` | A separate TypeScript project for optional Firebase Cloud Functions. |
| `LICENSE` | The repository's license terms. |
| `package.json` | Root app dependencies and commands such as `npm start` and `npm run typecheck`. |
| `package-lock.json` | Exact npm dependency resolution, so installs use consistent package versions. Normally update it through npm, not by hand. |
| `preview/` | Generated or design preview images, animations, and geometry. Not the source of app behavior. |
| `src/` | Main application source: routes, components, state, rules/data, services, types, and utilities. |
| `storage.rules` | Server-enforced access rules for Firebase Cloud Storage files. |
| `tsconfig.json` | TypeScript compiler settings, including strict checking and the `@/` path shortcut. |

`node_modules/` may appear after installing dependencies, and `.expo/` may appear after running Expo. These are generated local working folders, not hand-written app source. The file inventory below focuses on the actual project files and does not list every installed dependency.

---

## 4. App startup: from launch to the first useful screen

1. `package.json` says the app starts through `expo-router/entry`.
2. Expo Router reads the route files under `src/app/`.
3. `src/app/_layout.tsx` creates shared providers and a navigation stack.
4. `ThemeProvider` and `AuthProvider` make theme and sign-in data available to screens.
5. `src/app/index.tsx` checks whether the app is loading, whether a user signed in, whether 2FA is pending, and whether onboarding is complete.
6. It redirects the person to the appropriate route group: authentication, onboarding, or the main tabs.

In this context, a **provider** is a React component that makes shared information available to the components inside it. A **route** is a screen address. Expo Router normally derives routes from file and folder names. Parenthesized folders such as `(auth)` group related routes without adding that folder name to their public URL. A folder's `_layout.tsx` supplies navigation settings for routes inside that folder.

### Startup and route files

| File | Purpose and relationship |
| --- | --- |
| `src/app/_layout.tsx` | Root navigator. Wraps the route stack in safe-area, theme, and auth providers; handles the branded splash sequence and screen transitions. It uses `SplashSequence` and records when the welcome reveal should happen. |
| `src/app/index.tsx` | Entry gate. Reads `useAuth()` and redirects to 2FA, welcome, onboarding, or the tabs according to the current session/profile. |
| `src/app/+not-found.tsx` | Fallback page when a route cannot be found. |
| `src/app/(auth)/_layout.tsx` | Navigation settings shared by login, registration, welcome, reset-password, and 2FA screens. |
| `src/app/onboarding/_layout.tsx` | Holds a temporary onboarding draft in React Context, so the user's entries can move between the health, medical, location, and result screens before saving. |
| `src/app/(tabs)/_layout.tsx` | Defines the main tab bar and its screens, labels, icons, and platform-specific presentation. |

---

## 5. Complete `src/` file guide

### 5.1 `src/app/`: screens and navigation

| File | What it does | Important connections |
| --- | --- | --- |
| `src/app/(auth)/welcome.tsx` | Introductory screen and choices to sign in or register. | Uses shared UI, theme, branding, and Expo Router navigation. |
| `src/app/(auth)/login.tsx` | Collects credentials and starts sign-in. | Calls `auth.service.ts`; auth state is observed by `AuthContext`; may lead to 2FA. |
| `src/app/(auth)/register.tsx` | Collects new-account details and registers. | Calls `auth.service.ts`, then account/profile state flows through `AuthContext` and `user.service.ts`. |
| `src/app/(auth)/forgot-password.tsx` | Starts password recovery. | Calls the reset-email operation in `auth.service.ts`; demo mode uses the local backend instead. |
| `src/app/(auth)/verify-2fa.tsx` | Lets the signed-in person enter a one-time verification code. | Calls `twoFactor.service.ts`; successful verification completes the pending step in `AuthContext`. |
| `src/app/onboarding/health.tsx` | Collects age, height, weight, goal, and activity information. | Uses the shared onboarding draft, validation helpers, and BMI utilities. |
| `src/app/onboarding/medical.tsx` | Collects selected and custom medical-history information. | Uses condition definitions and the same onboarding draft. |
| `src/app/onboarding/location.tsx` | Collects region, city, income, and currency. | Uses location/currency constants and updates the onboarding draft. |
| `src/app/onboarding/result.tsx` | Reviews or completes onboarding and saves the health profile. | Converts draft strings into typed values, computes BMI, calls health/profile/advice services, then routes to the app. |
| `src/app/(tabs)/index.tsx` | The Today/dashboard tab. | Reads current health/profile/subscription from auth context; uses BMI/health components and navigation. |
| `src/app/(tabs)/advice.tsx` | Shows nutrition and exercise advice. | Uses `advice.service.ts`, `adviceEngine.ts`, food/exercise records, cache, and premium status. |
| `src/app/(tabs)/history.tsx` | Shows BMI and advice history. | Reads health/history through services and presents the result in charts and cards. |
| `src/app/(tabs)/profile.tsx` | Shows the user and account/health summary. | Reads auth context and may navigate to settings, subscription, or document/profile-photo flows. |
| `src/app/log-weight.tsx` | Adds a weigh-in outside initial onboarding. | Validates input, recalculates BMI, and saves health and BMI-history data through health services. |
| `src/app/subscription.tsx` | Shows plan choices and starts a subscription request. | Uses `constants/plans.ts` and `subscription.service.ts`; payment status has important production limitations described later. |
| `src/app/settings.tsx` | Manages theme, security options, password, export, deletion, and sign-out. | Calls theme/auth/2FA/storage/profile services and platform dialog/share helpers. |

The app route tree currently contains these folders under `src/app/`: `(auth)/`, `(tabs)/`, and `onboarding/`. Screen code belongs in `src/app/`; reusable visual pieces belong in `src/components/`, not in the route tree.

### 5.2 `src/components/`: reusable interface pieces

Components are reusable building blocks. A screen imports a component and supplies its inputs, called **props**. Components draw UI; services normally perform data work.

#### `src/components/ui/`

| File | Purpose |
| --- | --- |
| `src/components/ui/AppText.tsx` | Standardizes text variants, colors, and typography. |
| `src/components/ui/Button.tsx` | Reusable button styles, states, and accessibility behavior. |
| `src/components/ui/Card.tsx` | Common card/container surface for related content. |
| `src/components/ui/Chip.tsx` | Small selectable or informational label. |
| `src/components/ui/EmptyState.tsx` | Friendly display for a screen with no records to show. |
| `src/components/ui/IconButton.tsx` | Accessible button whose visual content is an icon. |
| `src/components/ui/InlineAlert.tsx` | Inline error, warning, or status message. |
| `src/components/ui/Input.tsx` | Standardized text-entry control. |
| `src/components/ui/ListRow.tsx` | Consistent row for settings or lists. |
| `src/components/ui/ProgressRing.tsx` | Circular progress visual. |
| `src/components/ui/RevealCard.tsx` | Card with a reveal/entry presentation effect. |
| `src/components/ui/Screen.tsx` | Shared screen frame, safe-area and spacing behavior. |
| `src/components/ui/ScreenHeader.tsx` | Reusable screen title/header. |
| `src/components/ui/SegmentedControl.tsx` | Compact choice between a small set of options. |
| `src/components/ui/StepIndicator.tsx` | Shows progress through a sequence such as onboarding. |

#### `src/components/health/`

| File | Purpose |
| --- | --- |
| `src/components/health/BmiChart.tsx` | Displays a series of BMI/history records as a chart. |
| `src/components/health/BmiGauge.tsx` | Visual BMI meter that combines a numeric result with category presentation. |
| `src/components/health/ConditionCard.tsx` | Presents a medical condition as a consistent card or choice. |
| `src/components/health/MetricTile.tsx` | Displays one health measurement and its label. |

#### `src/components/brand/`

| File | Purpose and relationship |
| --- | --- |
| `src/components/brand/BrandWatermark.tsx` | Reusable DHA brand watermark. |
| `src/components/brand/ProgressiveReveal.tsx` | Shared animated reveal behavior for content. |
| `src/components/brand/SplashSequence.tsx` | Branded launch sequence shown by the root layout. |
| `src/components/brand/splashState.ts` | Small helper for remembering whether the welcome screen should animate its reveal after splash. |

### 5.3 `src/context/`: shared changing state

**State** means information the UI needs to remember and react to when it changes.

| File | Purpose and relationship |
| --- | --- |
| `src/context/AuthContext.tsx` | Watches sign-in state and loads profile, health, subscription, and 2FA settings. Exposes `useAuth()` to screens. Delegates actual reads/writes to services. |
| `src/context/ThemeContext.tsx` | Tracks light/dark/system choice, reads device appearance, and exposes `useAppTheme()` and theme colors. Persists the preference using the cache/AsyncStorage helper. |

The onboarding draft is currently defined by a context inside `src/app/onboarding/_layout.tsx`, rather than in `src/context/`.

### 5.4 `src/constants/`: values used in many places

Constants are shared values that should be defined once rather than repeated across screens.

| File | Purpose |
| --- | --- |
| `src/constants/brand.ts` | DHA brand names, artwork references, or shared brand tokens. |
| `src/constants/conditions.ts` | Medical-condition IDs, display labels, and related shared definitions. |
| `src/constants/env.ts` | Reads `EXPO_PUBLIC_*` configuration, determines demo/Firebase mode, and exposes safe app settings. |
| `src/constants/locations.ts` | Cameroon region/location, currency, income-tier labels and affordability thresholds. |
| `src/constants/plans.ts` | Subscription plan prices, durations, features, and Mobile Money provider display information. |
| `src/constants/theme.ts` | Shared palette, typography, spacing, radii, and other visual design tokens. |

### 5.5 `src/data/`: the app's bundled recommendation catalogue

| File | Purpose and relationship |
| --- | --- |
| `src/data/foods.ts` | Local food records with region, price tier, nutrition tags, and medical suitability. The advice engine filters and scores these. |
| `src/data/exercises.ts` | Exercise records with BMI/age suitability, intensity, time, and resource needs. The advice engine uses these to form suggestions. |

This is code-bundled reference data, not a remote database. Changing a record changes recommendations the next time the app builds advice.

### 5.6 `src/services/`: operations and external systems

Screens should ask a service to do a data operation instead of embedding Firebase database code in every screen. Services are the main bridge between the interface and data systems.

| File | Job and connections |
| --- | --- |
| `src/services/firebase.ts` | Initializes Firebase App, Auth, Firestore, and optional Storage. Uses `constants/env.ts` and AsyncStorage persistence for Firebase Auth. |
| `src/services/auth.service.ts` | Register, sign in/out, watch session, password reset/change, and delete account. Switches between Firebase Auth and `demoBackend.ts`. |
| `src/services/user.service.ts` | Create/read/update user profile documents; mirrors useful profile data to the offline cache. |
| `src/services/health.service.ts` | Save/read the current health snapshot and add/read BMI history. Switches between Firestore and demo storage and uses the cache for offline reads. |
| `src/services/adviceEngine.ts` | Pure recommendation/business logic: scores and filters local food/exercise data based on health, region, budget, and conditions. Does not itself save to Firestore. |
| `src/services/advice.service.ts` | Calls the advice engine, caches a result, and optionally persists advice history. |
| `src/services/subscription.service.ts` | Reads and writes subscription data, computes whether a plan is active, and contains payment-start/confirmation behavior. See the production caveats in Section 9. |
| `src/services/twoFactor.service.ts` | Enables/disables 2FA, creates and verifies challenges, and switches between local demo and client-side Firestore logic. Production hardening is incomplete. |
| `src/services/storage.service.ts` | Uploads/deletes avatars and medical files in Firebase Storage, or handles limited demo metadata. Uses Storage rules and configuration. |
| `src/services/cache.ts` | Wraps AsyncStorage with cache keys and JSON read/write helpers for offline data and demo values. |
| `src/services/demoBackend.ts` | Local account/session and document-like storage for demonstration when Firebase is not selected. It is not production-grade authentication or secure storage. |

### 5.7 `src/types/`: the shape of information

| File | Purpose |
| --- | --- |
| `src/types/index.ts` | TypeScript domain vocabulary: health profile, BMI, conditions, food/exercise, advice, subscription, payment, user, and documents. Services/screens use these types to agree on field names and value choices. |

A **type** is a rule about what a value may look like. For example, it can require a health record to have numeric height and weight and one of the known BMI categories.

### 5.8 `src/utils/`: small reusable logic

| File | Purpose and callers |
| --- | --- |
| `src/utils/bmi.ts` | Calculates BMI, classifies it, and derives a healthy range/progress. Called by onboarding, dashboard, and weight logging. |
| `src/utils/dialogs.ts` | Makes alert/confirmation behavior work consistently across web and native platforms. |
| `src/utils/errors.ts` | Converts/logs errors and identifies network/offline errors for services and screens. |
| `src/utils/format.ts` | Shared display formatting, such as dates or numbers. |
| `src/utils/validation.ts` | Checks user-entered values and returns clear validation results before saving. |
| `src/utils/viewport.ts` | Shared viewport/screen-size helpers for responsive layouts. |

---

## 6. Other project folders and their files

### 6.1 `assets/`

These are files, not code modules. Expo configuration and screen components refer to them by path.

- `android-icon-background.png`, `android-icon-foreground.png`, and `android-icon-monochrome.png`: Android adaptive-icon layers.
- `favicon.png`: browser tab icon.
- `icon.png`: app icon.
- `splash-icon.png`: Expo's general splash image.
- `dha-splash-blue-dark.png` and `dha-splash-blue-light.png`: dark/light branded launch artwork selected by `app.json`.
- `dha-splash-dark.gif`, `dha-splash-dark.mp4`, `dha-splash-light.gif`, and `dha-splash-light.mp4`: branded animation/video variants for previews or splash presentation.
- `images/dha-doodle-dark.png` and `images/dha-doodle-light.png`: decorative theme-specific artwork.
- `images/dha-logo-blue.png`, `images/dha-logo-green.png`, `images/dha-logo-green-dark.png`, and `images/dha-logo-green-light.png`: brand-logo variants used according to context/theme.

The root app uses `app.json` and component imports to decide which of these assets are actually displayed. An asset existing in the folder does not by itself mean the app uses it.

### 6.2 `docs/`

- `LEARN-THE-PROJECT.md`: earlier learning notes. It contains useful beginner explanations but refers to some earlier project details; compare with the live code.
- `DHA-REPOSITORY-AND-ARCHITECTURE-GUIDE.md`: this current guide's editable source.
- `push-from-phone.md`: instructions for using/pushing from a phone workflow.
- `screenshots/01-welcome.png`: welcome-screen reference.
- `screenshots/02-dashboard-light.png`: light dashboard reference.
- `screenshots/03-dashboard-dark.png`: dark dashboard reference.
- `screenshots/04-advice.png`: advice-screen reference.
- `screenshots/05-profile.png`: profile-screen reference.
- `screenshots/06-subscription.png`: subscription-screen reference.
- `screenshots/07-onboarding-metrics.png`: health onboarding reference.
- `screenshots/08-two-factor.png`: 2FA-screen reference.

### 6.3 `figma-plugin/`

This is design-tool support, separate from the app that users install.

- `README.md`: how to load/use this plugin.
- `manifest.json`: plugin identity and Figma entry-point declaration.
- `code.js`: plugin-side logic executed by Figma.
- `ui.html`: plugin user-interface page.
- `tokens.json`: design tokens that can be shared with design work.
- `dha-logo.png`: image used by the plugin interface.

### 6.4 `preview/`

These are visual previews and generated design output, not the live app's business logic.

- `dha-splash-dark.gif`, `dha-splash-dark.mp4`, `dha-splash-light.gif`, `dha-splash-light.mp4`: rendered splash-motion previews.
- `geometry.json`: layout/animation geometry used by the preview/design workflow.
- `logo-green-dark.png`, `logo-green-light.png`: preview logo variants.
- `sheet-dark.png`, `sheet-light.png`: preview sheets in dark and light themes.
- `welcome-dark.png`, `welcome-light.png`: welcome-screen previews in both themes.

### 6.5 `functions/`

This folder has its own `package.json` and TypeScript build. It runs on Firebase's server environment, not inside the phone app.

- `package.json`: server dependencies and `build`, `serve`, `deploy`, and `logs` commands.
- `tsconfig.json`: compiler rules for the server TypeScript project.
- `src/index.ts`: exported server endpoints/triggers, including OTP-related work, Mobile Money charge creation, webhook handling, and callable verification. Treat this as production-incomplete unless provider setup, authentication, and verification are tested and secured.

`firebase.json` tells the Firebase CLI that `functions/` is the source folder and that its runtime is Node.js 20. The functions project uses Firebase Admin, which has trusted server privileges; that is why its credentials/secrets and input checks must be protected carefully.

---

## 7. Root configuration files: how the developer tools connect

| File | How to understand it |
| --- | --- |
| `package.json` | The app's shopping list and command menu. `dependencies` are packages the app uses; scripts such as `start` and `typecheck` are commands. |
| `package-lock.json` | The exact dependency resolution generated by npm. Commit it so other developers can install a matching dependency tree. |
| `tsconfig.json` | Turns on strict TypeScript checks and maps `@/*` to `src/*`. |
| `app.json` | Expo settings for app display name, icons/splash, permissions, plugins, and Android/iOS/web identity. |
| `.env.example` | Documents the names of local configuration variables without needing to reveal a developer's private `.env`. |
| `.env` | Local machine configuration. Expo exposes variables named `EXPO_PUBLIC_*` to the client bundle, so never put passwords, service-account keys, or private server secrets in them. |
| `firebase.json` | Firebase CLI deploy/emulator configuration, connecting Firestore rules/indexes, Storage rules, functions source, and hosting output. |
| `firestore.rules` | Rules checked by Firestore for each database operation. |
| `firestore.indexes.json` | Indexes required for queries that combine filtering and ordering. |
| `storage.rules` | Rules checked by Cloud Storage for file access. |
| `LICENSE` | Legal terms for use and sharing. |
| `.gitattributes` | Git's handling rules for selected file types. |
| `.gitignore` | Prevents local secrets, generated output, and bulky runtime folders from being committed. |

---

## 8. The main communication flows

### 8.1 Sign-in and app routing

```text
login.tsx or register.tsx
    -> auth.service.ts
        -> Firebase Authentication OR demoBackend.ts
    -> Firebase/demo session changes
    -> AuthContext.tsx observes the change
    -> user.service.ts, health.service.ts, subscription.service.ts,
       twoFactor.service.ts load user data
    -> src/app/index.tsx selects the next route
```

Firebase Authentication proves which account is signed in and provides a user ID. It does not automatically create the separate profile document in Firestore; `user.service.ts` creates/ensures that profile. The stable user ID is then used to associate profile and health data with the same person.

### 8.2 Completing onboarding

```text
health.tsx -> medical.tsx -> location.tsx -> result.tsx
       \________ temporary shared draft in onboarding/_layout.tsx ________/
result.tsx
    -> validation.ts checks entries
    -> bmi.ts computes BMI and category
    -> health.service.ts saves health snapshot + BMI record
    -> user.service.ts marks onboarding complete
    -> advice.service.ts may create/store initial advice
    -> AuthContext refreshes shared state
    -> router displays the main tabs
```

The draft is temporary in-memory screen state while the flow is being completed. A saved health snapshot is different: it is durable data written through a service.

### 8.3 Building nutrition and exercise advice

```text
Advice screen
    -> advice.service.ts
        -> adviceEngine.ts
            -> types/index.ts for expected input/output shapes
            -> foods.ts + exercises.ts for candidates
            -> locations.ts for income affordability levels
            -> conditions.ts for readable safety labels
            -> bmi.ts for BMI category fallback
        -> cache.ts stores latest advice for offline viewing
        -> Firestore advice collection OR demoBackend stores history
```

The engine is rule-based, not an AI model. It filters foods by affordability and medical exclusions, ranks what remains, ranks appropriate exercises, and assembles advice and warnings. It uses `HealthData` supplied by the caller; it does not query the database itself.

### 8.4 Editing weight and displaying history

```text
log-weight.tsx
    -> validation.ts
    -> bmi.ts
    -> health.service.ts
        -> healthData/{uid} current snapshot
        -> users/{uid}/bmiHistory/{recordId} history entry
        -> cache.ts local mirror
dashboard/history screens
    -> AuthContext and/or health.service.ts read the saved values
    -> BmiGauge / BmiChart render them
```

The current health snapshot is the latest state. BMI history is a sequence of dated measurements. These answer different questions and therefore are stored separately.

### 8.5 Theme changes

```text
Settings screen
    -> ThemeContext.setPreference()
    -> React state changes, so themed screens redraw
    -> cache.ts / AsyncStorage persists preference on device
    -> AuthContext can load a saved profile preference after sign-in
```

Theme colors are defined in `constants/theme.ts`. `useAppTheme()` distributes the chosen palette to UI components and screens.

### 8.6 Demo, cloud, and offline selection

`constants/env.ts` reads local environment variables and computes `isFirebaseConfigured` from the Firebase client keys and the force-demo flag. Services use that decision to choose Firebase or the local demo backend.

```text
Screen -> service
           |
           +-- Firebase mode: Firebase client SDK -> Firebase Auth/Firestore/Storage
           |
           +-- Demo mode: demoBackend.ts -> AsyncStorage
           |
           +-- Cache: cache.ts -> AsyncStorage copy for selected recent data
```

These are related but not identical:

- **Demo backend** supplies a local account/session and document-like store in place of cloud services.
- **Offline cache** keeps selected previously loaded values available if a cloud request is unavailable.
- **Firebase** is the hosted backend. Firestore's in-memory cache is configured in `firebase.ts`; the app's persistent offline mirror is implemented by `cache.ts`.

Some service operations write the cache first, then send the cloud write. Read paths generally try the configured backend and use cached values for recognized offline errors. Do not assume every write is automatically queued and synchronized later: inspect the specific service before claiming an offline write queue exists.

### 8.7 Payment and server communication

An ideal trusted payment flow is:

```text
App asks an authenticated Cloud Function to start a charge
    -> function checks the signed-in identity and validates amount/plan
    -> function sends the request to the payment provider
    -> provider sends a signed result to a webhook
    -> webhook verifies the provider signature and transaction/reference
    -> trusted server updates subscription in Firestore
    -> app reads updated subscription and unlocks premium
```

In the current tree, this is not fully connected end-to-end. The client subscription service writes a pending request and has a demo/pilot confirmation method. The code contains comments for the callable integration. Firebase rules are intended to prevent the client from granting itself paid status. The functions source includes skeleton functions, but a TODO notes that webhook signature verification is missing. Do not use the current skeleton for real payments until integration and security review are complete.

---

## 9. Firebase data model and security

### 9.1 Database concepts in simple words

Firestore is a document database. Think of a **collection** as a named drawer and a **document** as one record in that drawer. A document contains fields with values; some fields can contain nested objects or arrays. A document path identifies the record.

Example path: `users/{uid}` means a document inside the `users` collection, where `{uid}` is replaced by an actual Firebase user ID. Example subcollection path: `users/{uid}/bmiHistory/{recordId}`.

| Firestore path | Contents and app owner |
| --- | --- |
| `users/{uid}` | Profile, preferences, onboarding status, and subscription summary. `user.service.ts` writes it. |
| `users/{uid}/bmiHistory/{recordId}` | Dated BMI/weight/height records. `health.service.ts` writes and reads them. |
| `healthData/{uid}` | Most recent health values, medical history, income, and location. `health.service.ts` owns this. |
| `advice/{adviceId}` | Saved advice history. `advice.service.ts` writes it and filters it by owner when reading. |
| `subscriptions/{uid}` | Plan/payment state. `subscription.service.ts` uses it; trusted payment confirmation must be server-side. |
| `twoFactorChallenges/{uid}` and `{uid}_settings` | OTP challenge and 2FA preference records. `twoFactor.service.ts` uses them. |

Authentication data and app profile data live in different Firebase products: Firebase Authentication stores credentials/account identity, while Firestore stores DHA profile and health records. The app joins them by using the Auth user ID as `uid`.

### 9.2 Rules, indexes, and files

- `firestore.rules` checks who can read or write each Firestore document. It is not merely frontend validation: Firebase enforces it on the service.
- `storage.rules` checks who can read/write uploaded files, including allowed MIME types and size limits.
- `firestore.indexes.json` declares indexes for compound or ordered queries.
- `firebase.json` tells the Firebase CLI where each of these files lives and how to deploy them.

The app should treat all client input as modifiable by a determined user. Hiding a button or disabling a control is not a security boundary. Rules and trusted server functions enforce permissions.

### 9.3 Important implementation limits to understand

This section distinguishes code that exists from functionality that is fully production-ready:

1. **Demo password handling is not secure.** `demoBackend.ts` uses a small non-cryptographic hash and device storage. It is only for demonstrations and must not hold real passwords or sensitive real health accounts.
2. **Client-side 2FA is not strong production 2FA.** The current client service generates the code and performs verification. In Firebase mode it stores a hash, but the challenge is still managed by client code and the Firestore rules allow owner access. The callable `verifyOtp` function exists separately, but the current client verifier does not call it.
3. **OTP delivery needs verification.** The function code is a scaffold and must be checked against the current trigger/data shape and actual email/SMS provider before deployment. Do not assume the function presently sends a real code.
4. **Payment confirmation must not be trusted to the app.** The current subscription service includes a pilot/demo paid-confirmation path. Firebase rules intentionally restrict client changes to pending subscription state. A real webhook must authenticate and verify the provider result before a server writes premium status.
5. **Webhook signature verification is explicitly unfinished.** The functions source has a TODO for it. Never accept an unverified internet request as proof of payment.
6. **Storage availability depends on the Firebase project/configuration.** `env.ts` has a flag for it, and `storage.service.ts` reports an unavailable-storage error. Check the real Firebase console and local environment instead of relying on old documentation claims.
7. **Environment variables prefixed `EXPO_PUBLIC_` are shipped to the client.** They are not suitable for private credentials. Server API tokens belong in Firebase Functions secrets or another secure server-side secret store.
8. **Health recommendations are general guidance, not medical diagnosis.** The app includes caution text, but users should ask qualified health professionals about medical conditions.

---

## 10. How to learn the whole repository systematically

Read and understand in this order; each step builds on the previous one:

1. **Project map and commands:** `README.md`, `package.json`, `app.json`, `tsconfig.json`.
2. **Route/startup:** `src/app/_layout.tsx`, then `src/app/index.tsx`, then the `(auth)`, `onboarding`, and `(tabs)` route layouts.
3. **One screen in detail:** follow `onboarding/health.tsx` and identify what is JSX, local state, an event, validation, and navigation.
4. **Shared UI:** inspect `components/ui/AppText.tsx`, `Button.tsx`, `Input.tsx`, and `Screen.tsx`.
5. **Types and small calculations:** `types/index.ts`, `utils/validation.ts`, then `utils/bmi.ts`.
6. **Shared state:** `context/ThemeContext.tsx`, `context/AuthContext.tsx`, and onboarding's local context.
7. **A complete data flow:** follow one onboarding save from screen → service → cache/demo or Firestore → context → dashboard.
8. **Advice logic:** start with `data/foods.ts` and `data/exercises.ts`, then follow `adviceEngine.ts`, `advice.service.ts`, and the advice screen.
9. **Database understanding:** read the types, service data paths, Firestore schema table above, rules, and indexes together.
10. **Backend safety:** trace a subscription request from screen through service, Firebase rules, Cloud Function, and provider callback. Identify every point where the current integration is incomplete.
11. **Assets and design:** `constants/theme.ts`, `constants/brand.ts`, the UI components, `assets/`, `preview/`, and `figma-plugin/`.

For each file, ask four basic questions:

1. Who imports or calls this file?
2. What does it receive as input?
3. What does it return, display, or save?
4. Which file or system receives the result next?

That is how to understand communication between files: follow imports, function calls, data types, and the values passed at each call. A folder name alone does not prove which files are in use.

---

## 11. Beginner glossary

| Word | Simple meaning |
| --- | --- |
| React Native | A way to build mobile screens with JavaScript/TypeScript and React components. |
| Expo | Tools that make it easier to run, package, and configure a React Native app. |
| TypeScript | JavaScript with extra rules that describe what types of values are expected. |
| JSX | Tag-like syntax inside JavaScript/TypeScript used to describe interface elements. |
| Component | A reusable piece of interface, usually a function that returns JSX. |
| Props | Inputs passed from one component to another. |
| State | Information the app remembers while it is running and that can trigger a screen update. |
| Context | A way for many screens to read shared state without passing it through every layer by hand. |
| Route | A named screen/location in the app. |
| Service | Code that performs a task such as signing in, loading advice, or saving a record. |
| API/SDK | A defined way for one piece of software to ask another piece to do something. An SDK is a packaged set of tools for that system. |
| Database | A system for storing and retrieving organized information. |
| Authentication | Checking who has signed in. |
| Authorization | Deciding what an identified user is allowed to read or change. |
| Cache | A local copy used to make previously loaded data quicker or available offline. |
| Cloud Function | Server-side code that runs in Firebase, away from the user's phone. |
| Type/interface | A description of the shape and allowed values of data. |
| Dependency | A package/library the project uses, listed in `package.json`. |

---

## 12. Final mental model

When a person taps something, a screen handles the interaction. The screen can update its local state, call a service, or navigate to another route. Shared context makes account and theme state available throughout the app. A service applies the app's data rules and chooses Firebase or the demo backend according to configuration. The cache can provide selected old data when a network read fails. Firestore and Storage rules enforce cloud access. Cloud Functions can perform privileged server-side work, but only where the client actually calls them and the server flow has been completed and secured.

The dependable way to understand any feature is to trace it in both directions:

```text
visible control -> screen handler -> service -> data source -> returned value
returned value -> context or screen state -> UI component -> visible result
```

This repository is the learning material. We will study one small path at a time, define every new term, and verify what the code really does before moving on.
