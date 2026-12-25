# DHA — Figma Design System & 22 Screens Generator

A local Figma plugin that builds the **Clean Vitality** design system and **all 22 screens**
from this repository directly on your Figma canvas as editable frames (390 × 844, iPhone 14/15).

Because the Arena Figma connector is **read/comment-only** (it cannot create frames), this plugin
lets you generate the designs inside Figma yourself in one click.

## Install & run (Figma Desktop)

1. Open **Figma Desktop** (local plugins require the desktop app).
2. Create a new design file, e.g. `DHA — Mobile UI`.
3. Menu: **Plugins → Development → Import plugin from manifest…**
4. Select `figma-plugin/manifest.json` from this repository.
5. Menu: **Plugins → Development → DHA — Design System & 22 Screens**.
6. Click **Generate DHA designs** (optionally tick *Also generate a dark-mode screen set*).
7. Wait a few seconds — six new pages appear in the left Pages panel.

## What gets created

| Figma page | Contents |
| --- | --- |
| `DHA / Design System` | 23 light + 23 dark Colour Styles, 10 Text Styles, palette swatches, typography scale, editable master components (`Button / Primary`, `Card`, `Input`, badges) |
| `DHA / 01 Root & Layouts` | 5 infrastructure frames (providers, gate, stacks, tab bar, onboarding draft) |
| `DHA / 02 Auth` | welcome, register, login, verify-2fa, forgot-password |
| `DHA / 03 Onboarding` | health, medical, location, result |
| `DHA / 04 Main tabs` | Today, Advice, History, Profile (with tab bars) |
| `DHA / 05 Standalone` | log-weight, subscription, settings, +not-found |
| `DHA / Dark · 22 screens` | only if the dark checkbox was ticked |

Every screen frame stores `route`, `file` and `role` in Figma plugin data — inspect it with any
plugin that reads plugin data, or rely on the frame names which include the route.

## Design fidelity

- Colours, radii (`10/14/18/22`), spacing (`4/8/12/20/28/40`) and type scale come from
  `src/constants/theme.ts`.
- All buttons are ≥ 44 pt tall and all touch targets ≥ 44 × 44 (NF-010).
- Category colour-coding follows Clean Vitality: emerald = health/BMI, orange = sport/premium,
  sky = food/hydration.
- Screen copy and BMI example (172 cm / 82 kg → **27.7 · Overweight**, healthy range
  **54.7–73.7 kg**) match the running app.

## Regenerating

Running the plugin again deletes only the `DHA / …` pages it created before rebuilding them;
your other Figma pages are untouched. **Any manual edits inside `DHA / …` pages are overwritten
on regeneration** — duplicate a frame first if you want to keep a custom variant.

## Companion documents

- `DHA-React-Native-and-Firebase-Course.pdf` — the full React Native + Firebase course.
- `DHA-Page-by-Page-Reference.pdf` — role, data and verification for every route.
- `docs/LEARN-THE-PROJECT.md` — quick personalisation map.
