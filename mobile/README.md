# Infini Ski — Mobile App (iOS & Android)

A cross-platform mobile app for Infini Ski members, built with [Expo](https://expo.dev) (React Native). One codebase builds both iOS and Android binaries.

## Features

- **Home** — landing screen with quick access tiles.
- **Members Area** — secure WebView into `https://www.infini.ski/members` with persistent cookies so members stay signed in.
- **Book a Session** — WebView into the existing booking flow on infini.ski, so every booking uses the same backend as the website.
- **Contact Us** — native form that composes an email, plus one-tap Call / Email / Website shortcuts.

Using WebViews for Members & Booking means the app always stays in sync with the website — no duplicated backend, no re-implemented auth. The shell is fully native (navigation, status bar, tabs, forms, deep links).

## Project layout

```
mobile/
├── App.js                 # bottom-tab navigation
├── app.json               # Expo config (icons, bundle IDs, URLs)
├── eas.json               # EAS Build profiles (dev / preview / production)
├── package.json
└── src/
    ├── config.js          # reads URLs from app.json -> extra
    ├── theme/colors.js    # Infini Ski brand palette
    ├── components/
    │   ├── Header.js
    │   ├── PrimaryButton.js
    │   └── WebScreen.js   # reusable WebView with loading / error / back
    └── screens/
        ├── HomeScreen.js
        ├── MembersScreen.js
        ├── BookScreen.js
        └── ContactScreen.js
```

## Configure

Edit `app.json` → `expo.extra` to change the URLs or contact details without touching code:

```json
"extra": {
  "siteUrl": "https://www.infini.ski",
  "membersUrl": "https://www.infini.ski/members",
  "bookingUrl": "https://www.infini.ski/book",
  "contactEmail": "info@infini.ski",
  "contactPhone": "+441234567890"
}
```

> Confirm the exact `/members` and `/book` paths on infini.ski and update them here. If the site uses a subdomain (e.g. `members.infini.ski`), set that as `membersUrl`.

## Run locally

```bash
cd mobile
npm install
npx expo start           # scan QR with Expo Go on iOS/Android
npx expo start --ios     # iOS simulator (macOS)
npx expo start --android # Android emulator
```

## Build for the stores

Uses [EAS Build](https://docs.expo.dev/build/introduction/) — no local Xcode/Android Studio required.

```bash
npm i -g eas-cli
eas login
eas build:configure

# Cloud builds
eas build --platform ios         # produces .ipa for App Store / TestFlight
eas build --platform android     # produces .aab for Play Store
eas build --platform all

# Submit to the stores
eas submit --platform ios
eas submit --platform android
```

Bundle identifiers are set in `app.json`:
- iOS: `ski.infini.app`
- Android: `ski.infini.app`

Update `version`, `ios.buildNumber`, and `android.versionCode` for each release.

## Assets

Place the following in `mobile/assets/` before first build:
- `icon.png` — 1024×1024 app icon
- `adaptive-icon.png` — 1024×1024 Android adaptive foreground
- `splash.png` — 1284×2778 (or similar) splash image
- `favicon.png` — 48×48 web favicon

The Infini Ski logo at the repo root (`logo.png`) can be used as the source.
