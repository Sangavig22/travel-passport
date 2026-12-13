# TravelPassport

**TravelPassport — Discover the world. Collect experiences.**

A React Native country discovery app with secure demo authentication, search and region filters, country details, saved favourites, visited-country tracking, and country-specific travel planning tools.

## Features

- Country catalogue and details from REST Countries v5.
- Debounced country search and region filters.
- Favourites and visited countries saved locally.
- My Passport progress and lists.
- Country attractions and culture notes for Japan only; each curated item links to its source. Other countries show an explicit unavailable message.
- Country essentials and a per-country preparation checklist saved on-device.
- Private, per-country travel journal entries with date and personal rating, saved on-device.

## Application architecture and decisions

- The project uses feature folders under `src/features` so auth, countries, favourites, visited tracking, and travel tools keep their own screens, state, services, and types.
- Redux Toolkit owns app state. RTK Query handles the REST Countries v5 catalogue and country-by-code requests, caching responses for reuse by Discover, Details, Favourites, and My Passport.
- The countries API adapter handles the v5 response shape and pagination, then maps responses to the shared `Country` model. Navigation passes an ISO country code to Country Details and the travel screens; each screen retrieves its own country data.
- React Hook Form manages login and registration forms, with Zod schemas for input validation. Authentication uses DummyJSON demo users. DummyJSON registration is simulated and does not create a permanent account.
- The app stores the access token with `react-native-keychain`. It restores a session by validating the stored token with DummyJSON and clears it on logout. Favourites, visited codes, checklist progress, and private journal entries use separate AsyncStorage data.
- Screens share design tokens and Feather icons. The existing bottom tabs are Discover, Favourites, and My Passport; country-specific tools are reached from Country Details through the typed stack navigator.

## Setup

1. Install Node.js version required in `package.json`, Android Studio, and the Android SDK.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `REST_COUNTRIES_API_KEY` to your own key. Do not commit `.env` or share the key.
4. Start Metro with `npm start -- --port 8082`.
5. In another terminal, connect an Android device or launch an emulator and run `npm run android -- --port 8082`.

A key bundled into a React Native app can be extracted from the application package. The local key setup is for coursework and development; a backend proxy is preferable for production.

## Checks

```sh
npm run typecheck
npm run lint
npm run format:check
npm test -- --runInBand
```

Android build: `cd android && gradlew.bat assembleDebug` on Windows.

## Data notes

Country essentials come from REST Countries v5. Attractions and culture screens search country-specific Wikipedia pages through Wikimedia's REST API and show Commons images only when author and license metadata are available. Results must mention the selected country in their page text, and the app keeps the verified Japan notes as a fallback. Image and article attribution appear in the app and the source register at [`docs/TRAVEL_CONTENT_SOURCES.md`](docs/TRAVEL_CONTENT_SOURCES.md). The app does not supply visa, safety, weather, current restriction, transport-price, or review data.
