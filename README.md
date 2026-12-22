# WarmCheck

A home heating safety planner for anyone running a space heater, gas or kerosene heater, or wood stove through a cold season. Enter the heater type, room size, distance to fabric and furniture, smoke alarm state, carbon monoxide alarm state, children and pets, overnight use and ventilation. WarmCheck returns a 0 to 100 risk score with a band, safer setup advice, an ordered before, during and night checklist, a fix first list, and a plain words coach explanation.

**Live web app:** TODO (link added at publish time)
**Design file:** https://www.figma.com/design/J9GHN5ul83LzrJCrZoAkMw

## Who it helps

- Families heating a bedroom or nursery with a portable heater and wondering how close is too close.
- Renters and caregivers checking an older relative's heater setup before a cold night.
- Anyone using a gas, kerosene or wood heater who needs the carbon monoxide and ventilation picture in plain words.

## Features

- **Heating check** with a hearth arch hero and room diagram: heater type (electric, oil filled, ceramic, gas, kerosene, wood), room size, clearance distance, smoke and carbon monoxide alarms, children and pets, overnight use, and ventilation.
- **Transparent score**: every factor and its points are shown, so the score can be argued with and improved. Fuel burning heaters in sealed rooms and missing carbon monoxide alarms compound, exactly as they do in real homes.
- **Safer setup advice**: the single most useful change for your setup, from the 3 foot clearance zone to alarms to the off before sleep rule.
- **Ordered checklist**: before you switch on, while it runs, and at night, with saved tick state.
- **Fix first list**: the short list of repairs that matter most, in order.
- **Plain words coach**: a plan, a note for the household, or a checklist, plus answers to heating safety questions. Live answers come from the Python backend with Gemini; without it, a clearly labelled DEMO on-device engine answers.
- **Saved setups and history**: selections start fresh every visit, saved setups and past checks stay for one tap reuse, with clear history in Settings.
- **Seeded demo scenario**, clearly labelled and clearable, so the first open shows a real severe setup.
- **Accounts**: welcome gate with Continue with Google, create account, log in with forgot password, and continue without an account (guest mode lasts one visit). Signed in users stay signed in, can edit their display name and profile picture, and see their email and sign in method. Accounts activate when the Firebase project is configured; until then the app runs fully in local and guest mode.
- **Premium hearth design**: warm amber and ember on cream, Fraunces display serif, hearth arch hero with a room diagram, flame droplet refresh, spring press physics, haptics, a flat labeled bottom dock, and responsive layouts for phones, foldables, tablets and desktop, including a two pane layout on wide screens.

## Safety note

WarmCheck gives general guidance only. It is not a substitute for the manufacturer instructions for your heater or for local fire guidance, and its risk score is an estimate from what you enter, not an inspection of your home. Follow the manual for your exact heater and your local fire service advice. If an alarm is sounding, or anyone has headache, dizziness, nausea or confusion, leave the building at once and call emergency services from outside.

## Tech stack

- React Native and Expo (SDK 58) with TypeScript: one codebase for Android, iOS and web.
- Python serverless backend in `api/coach.py` (Vercel): `POST /api/coach` and a health `GET`. Google Gemini (`gemini-3.5-flash-lite`) is called server side only, with the key in the `GEMINI_API_KEY` environment variable. Without a key the backend answers with the labelled demo coach.
- Firebase Authentication and Firestore wiring (Email/Password and Google, per user data under `users/{uid}` with owner only rules in `firestore.rules`), configured at publish time.
- react-native-reanimated, react-native-gesture-handler, expo-blur, expo-haptics, expo-linear-gradient, react-native-svg.

## How to run

```sh
npm install
npm run web        # web
npm run android    # Android (Expo Go or emulator)
npm run ios        # iOS (Expo Go or simulator)
npm run typecheck  # TypeScript, zero errors
npm run lint       # ESLint
npm run test:warm  # heating-risk engine tests
python3 -m unittest discover -s tests -v  # Python coach tests
npx expo export --platform web
```

The web deploy serves `api/coach.py` as a same origin serverless function; set `GEMINI_API_KEY` in the hosting environment for live coach answers. Native builds can point at a deployed backend with `EXPO_PUBLIC_API_URL`. The Gemini key never goes in app code or this repo.

Android preview builds use the EAS preview profile in `eas.json`, and `.github/workflows/build-apk.yml` builds a release APK whose title is stamped from `package.json`.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).
