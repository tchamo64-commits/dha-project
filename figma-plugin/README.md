# DHA — Clickable Prototype & Design System (Figma Plugin)

Generates **all 22 editable screens** from `src/app/` onto one Figma page and wires **~58 native Figma prototype interactions**, so you can press **▶ Play** and click through the entire DHA app — while every layer stays editable.

This local plugin exists because the Arena Figma connector is read/comment-only and cannot create frames on a canvas.

## Your green brand logo
`dha-logo.png` is the Clean Vitality green DHA mark (from `src/constants/theme.ts` colours). It is embedded in `code.js` and placed as an editable image layer on `welcome.tsx` and the Design System page — no external network needed. To swap the logo, replace `dha-logo.png` and regenerate `DHA_LOGO_B64` in `code.js`.

## Install & run (Figma Desktop)

1. Open **Figma Desktop** (local plugins require the desktop app), create a new design file.
2. **Plugins → Development → Import plugin from manifest…** → select `figma-plugin/manifest.json`.
3. **Plugins → Development → DHA — Design System & 22 Screens** → click **Generate clickable prototype**.
4. Optionally tick *Also generate a dark-mode screen set*.
5. Wait a few seconds → **Plugins → Development → Open Console** isn't needed; the panel reports `22 editable screens · 58 prototype clicks wired`.

## Click through the app

1. In the **Pages** panel, select **`DHA / ▶ Clickable Prototype`** (the plugin leaves it active).
2. Click the **▶ Play** button at the top-right (or `Shift + P`).
3. Figma opens Presentation view starting at **`welcome.tsx`** (set as the flow starting point).
4. Tap buttons, tab bar icons, list rows and text links to move through:

```
welcome → register / login → verify-2fa → health → medical → location → result
        → Today ⇄ Advice ⇄ History ⇄ Profile → log-weight / settings / subscription
        → sign out → welcome
```

- Every button, tab cell, list row, segmented control, chip and link carries a native Figma `On click → Navigate to` reaction with a 250 ms Smart Animate transition.
- **Escape** exits Presentation view and returns to editable Design mode.
- All 22 frames remain normal editable Figma layers — double-click any text, change colours, or duplicate a frame.

## What gets created

| Figma page | Contents |
| --- | --- |
| `DHA / ▶ Clickable Prototype` | 22 **original** editable 390 × 844 mobile frames in 5 grouped rows, each with the green watermark (0.16 light / 0.22 dark) + 58 one-tap `ON_CLICK → NODE/NAVIGATE` connections, **plus** a separate 22-frame **Desktop hover view** row with 58 hover-reveal cards + two `flowStartingPoints` |

## Scope: mobile view unchanged, hover cards only in the desktop view
- **Mobile frames (390 × 844) and the React Native app on your phone** keep their original cards, icon tiles, watermark, and one-tap navigation — exactly as before.
- **Desktop hover view (1280 × 1040 frames, same page)** shows a flat, card-free phone preview: sections, metric columns and list rows sit directly on the background. In **▶ Play (desktop)**, hovering a row uses `MOUSE_ENTER → NODE / OVERLAY` to reveal its flex card; pressing **Open →** navigates via `ON_CLICK → NODE / NAVIGATE` to the matching mobile frame.
- **▶ Play starting points:** `DHA · mobile (as before)` is first/default; choose `DHA · desktop hover view` from the flow menu to try the hover cards.
| `DHA / Splash sequence` | 4 frames: static blue logo (video frame 0), blue→green morph with emerald ripple, light welcome with settled watermark, dark welcome with settled watermark |
| `DHA / Design System` | 23 light + 23 dark Colour Styles, 10 Text Styles, palette swatches, type scale, master components |

## Brand watermark geometry (shared with the app and splash video)
Centre **(195, 371.36)** on a 390 × 844 frame (50% width / 44% height), size **243.75 × 238.88**, top-left **(73.13, 251.92)**. Green token `#10B981` at 0.16 (light) and `#34D399` at 0.22 (dark). Defined once in `src/constants/brand.ts` and `preview/geometry.json`.
| `DHA / Dark · 22 screens` | only if the dark checkbox was ticked |

Every screen frame stores `route`, `file`, `role` and `mode` in Figma plugin data; interactive layers store `dhaHotspot` with the exact button/link label.

## Design fidelity & honesty

- Colours, radii (`10/14/18/22`), spacing (`4/8/12/20/28/40`) and type scale mirror `src/constants/theme.ts`.
- All buttons are ≥ 44 pt tall; Clean Vitality emerald/orange/sky category coding is preserved.
- Prototype flows mirror the app's navigation, but it is a **design prototype**: 2FA OTP is displayed on screen (`EXPO_PUBLIC_DEMO_2FA=true`), and Mobile Money stays `pending` until the server webhook is deployed.

## Regenerating

Running the plugin again deletes only `DHA / …` pages it created before rebuilding them; your other Figma pages are untouched. **Manual edits inside `DHA / …` pages are overwritten on regeneration** — duplicate a frame first if you want to keep a custom variant.

## Companion documents

- `DHA-React-Native-and-Firebase-Course.pdf` — full React Native + Firebase course.
- `DHA-Page-by-Page-Reference.pdf` — role, data and verification for every route.
- `docs/LEARN-THE-PROJECT.md` — quick personalisation map.
