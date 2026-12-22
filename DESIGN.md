# WarmCheck — Design

Daily app 39, built 2026-12-22. Home heating safety planner: heater type, room size, distance to fabric and furniture, smoke and carbon monoxide alarms, children and pets, overnight use and ventilation in; 0 to 100 risk score and band, safer setup advice, ordered before/during/night checklist, fix first list and a plain words coach out.

Design file: TODO (link added at publish time). Tokens and components plus one frame per screen below.

## Identity (distinct from StepSafe)

StepSafe was ice teal and coral, Plus Jakarta Sans, top segmented tabs, and a semicircular risk dial hero on pale frost. WarmCheck shares none of that chrome:

- **Palette:** warm amber and ember (`#D98E1B`, `#C7501F`) on cream (`#FBF3E7`) with deep brown ink (`#3B2314`). Ember is reserved for risk and the primary call to action.
- **Display font:** Fraunces 700/800 via `@expo-google-fonts/fraunces` (StepSafe used Plus Jakarta Sans).
- **Navigation:** flat labeled bottom dock, full width with a top rule and a filled active icon well (Check, Plan, History, Settings). Not a floating pill, not top segmented tabs.
- **Hero:** hearth arch with a flame whose height follows the score, beside a room diagram showing the heater, its dashed 3 foot clearance ring (red inside 3 feet, green beyond), and the nearest furniture at the entered distance. No dial, no photo hero.
- **Motif:** ember trail dots warming from amber to ember, reused in the mark, check and plan.
- **Refresh:** flame droplet that stretches and charges (header button on web, pull to refresh on native).
- **Cards:** two layer frosted glass (outer background and shadow, inner overflow hidden clip around the blur) and amber under-sheet cards, 30px radius, pill buttons with spring press to 0.95 and haptics.

## Tokens

- Colors, spacing, radii, type scale, shadows and breakpoints live in `lib/theme.ts` only.
- Breakpoints: under 600 compact phone, 600 to 840 foldable folded, 840 to 1280 two pane (hearth beside inputs), 1280 and up centered desktop shell. Checked widths for the run report: 360, 390, 430, 600, 840, 1024, 1440.
- Tap targets at least 44px, large type, band colors always paired with a text label and icon.

## Full flow inventory

1. **Welcome gate** (signed out, non guest): WarmCheck mark, headline, exactly four options — Continue with Google; Create account (display name, email, password, confirm with match check); Log in (email and password) with Forgot password reset email flow; Continue without an account (guest, per visit only). Disclaimer at the foot.
2. **Check** (`/`): labelled demo scenario banner with clear action (or load demo when cleared), hearth arch hero card with headline, safer setup, save setup, inputs card (room name, room size and clearance steppers, heater type, smoke alarm, carbon monoxide alarm, children and pets, overnight use, ventilation), score working card with per factor points, disclaimer. Two pane on wide screens.
3. **Plan** (`/plan`): score and band, ember trail, safer setup, progress count, ordered Before / While it runs / At night checklists with saved tick state, fix first pills, coach entry, disclaimer.
4. **Coach** (`/coach`): plain words plan, household note, heating checklist, optional note field, ask a question, DEMO or LIVE badge on every answer, disclaimer.
5. **History** (`/history`): saved setups with band pills, use and delete, past checks with one tap reuse, clear history, empty states.
6. **Setup detail** (`/detail`): entered values, score working, plan entry.
7. **Settings** (`/settings`): profile (picture, display name, email, sign in method, password reset, sign out) or guest account card routing to Welcome, setups summary, history with clear, help and about with version from app config.
8. **Help** (`/help`): score method, bands, the 3 foot rule, carbon monoxide, overnight use, extension cords, alarm sounding, disclaimer.
9. **States:** empty saved setups, empty history, loading dots on coach, saved and reused confirmations shown where the user is looking, error and message lines on Welcome and Settings.

## Transition and animation plan

- Screens fade through the stack; cards rise in with staggered springs.
- Hearth flame height follows the score and sways gently; the clearance ring turns red inside 3 feet; ember dots warm toward the danger end.
- Chips pop with a spring overshoot when selected; every button compresses to 0.95 with a light haptic.
- Flame droplet refresh stretches and charges while refreshing, then settles with a spring.
- Checklist ticks swap to a filled check with line through text in place.

## Accounts and data

- Firebase wiring is platform split: `lib/firebase.ts` (web, umbrella imports) and `lib/firebase.native.ts` (scoped `@firebase/*` with `initializeAuth` and `getReactNativePersistence(AsyncStorage)`), helpers re-exported from `./firebase`.
- `auth.authStateReady()` is awaited before the gate decides, so a slow session restore never drops a signed in user to Welcome.
- No Firebase project exists yet: `TODO-WARMCHECK` placeholders, `firebaseConfigured=false`, full local and guest mode. Per user data will live under `users/{uid}` with the owner only rules in `firestore.rules`. No plaintext passwords anywhere.
- Selections are fresh every visit (starting from the labelled demo scenario); history, saved setups and checklist tick state persist on device; clear history lives in Settings and History.

## Backend

Python serverless function in `api/coach.py` (even day rotation). `POST /api/coach` and health `GET`. Gemini `gemini-3.5-flash-lite` server side only via `GEMINI_API_KEY`; honest demo mode (`source: "demo"`) without a key or on any live failure. On the deployed web app the endpoint is same origin; native builds use `EXPO_PUBLIC_API_URL` when set, otherwise the labelled on-device demo coach answers. The Python engine mirrors `lib/warm.ts` so demo answers match the on-device score.

## Safety copy

General guidance only, not a substitute for manufacturer instructions or local fire guidance, on Welcome, Check, Plan, Coach, Detail, Help and Settings. Alarm sounding or symptoms (headache, dizziness, nausea, confusion) means leave the building and call emergency services from outside — stated in the disclaimer, coach tips, plan checklist and help.

## Per screen quality and distinctness check

Scored against the shared premium rules (bold display type, one theme color with discipline, everything rounded, generous whitespace, recurring micro components, big numbers with quiet labels, layered cards) and distinctness from StepSafe.

| Screen | Quality | Distinctness vs StepSafe | Notes |
| --- | --- | --- | --- |
| Welcome | Fraunces headline, ember CTA, cream glass | Warm serif and hearth mark vs ice sans and footprints | Four options exact |
| Check | Hearth arch hero, room diagram, big score | Arch plus diagram vs semicircular dial | Ring color teaches the 3 foot rule |
| Plan | Ordered sheets, fix first pills | Before/during/night vs before/during/after walk | Progress count visible |
| Coach | Badge honesty, dots loading | Same pattern, warm identity | DEMO labelled |
| History | Band pills, one tap reuse | Setups vs routes | Empty states present |
| Detail | Entered values plus score working | Heating fields only | — |
| Settings | Profile, setups, history, about | Bottom dock vs top tabs | Version from app config |
| Help | Seven plain answers | Carbon monoxide and clearance topics | Disclaimer repeated |
