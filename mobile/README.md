# Infini Ski — Mobile App (iOS & Android)

A cross-platform mobile app for Infini Ski members, built with [Expo](https://expo.dev) (React Native). One codebase builds both iOS and Android binaries.

## Features

- **Home** — landing screen with quick access tiles.
- **Members Area** — secure WebView into `https://www.infini.ski/members` with persistent cookies so members stay signed in.
- **Book a Session** — WebView into the existing booking flow on infini.ski, so every booking uses the same backend as the website.
- **Contact Us** — native form that composes an email, plus one-tap Call / Email / Website shortcuts.
- **Offline banner** — detects loss of connectivity and shows a non-blocking banner at the top of every screen.
- **Pull-to-refresh** — swipe down inside Members / Book to reload.
- **Back/forward gestures** — native iOS swipe gestures work inside WebViews.
- **Deep links & universal links** — `infiniski://book/abc123`, `infiniski://members/progress` and `https://www.infini.ski/book/*` all open the right screen at the right page (App Links / Universal Links are preconfigured — you just need to host the verification files on the site).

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

**Prerequisites**
- Node.js 18+ (`node --version`)
- On a phone: the free **Expo Go** app from the App Store / Play Store
- (Optional) macOS + Xcode for the iOS simulator
- (Optional) Android Studio for an Android emulator

**Steps**

```bash
cd mobile
npm install              # ~1 min, installs React Native + Expo deps
npx expo start           # starts the dev server and prints a QR code
```

Then:

- **On a physical phone** — open Expo Go and scan the QR code. The app hot-reloads as you edit files.
- **iOS simulator (macOS only)** — press `i` in the Expo terminal, or run `npx expo start --ios`.
- **Android emulator** — press `a`, or run `npx expo start --android`.
- **Web preview** (fastest sanity check, some WebView features disabled) — press `w`.

**Test deep links during development**

```bash
# iOS simulator
xcrun simctl openurl booted "infiniski://book/lesson-123"

# Android emulator
adb shell am start -W -a android.intent.action.VIEW -d "infiniski://members/progress"
```

**Common issues**
- *"Something went wrong" on launch* — clear the Metro cache: `npx expo start -c`.
- *WebView shows a blank page* — check the URLs in `app.json` → `expo.extra` actually exist on infini.ski.
- *Deep links don't open the app on the real site yet* — you need to host `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` on infini.ski for Universal Links / App Links; custom scheme (`infiniski://`) works immediately.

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
