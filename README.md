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

Country essentials come from REST Countries v5. Attractions and cultural notes are a small curated set for Japan, with source links in the app and the source register at [`docs/TRAVEL_CONTENT_SOURCES.md`](docs/TRAVEL_CONTENT_SOURCES.md). The app does not supply visa, safety, weather, current restriction, transport-price, or review data.
