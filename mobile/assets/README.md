# App assets

Place these PNGs here before your first `eas build`:

- `icon.png` — 1024×1024 (no transparency) — used for iOS & Android app icons
- `adaptive-icon.png` — 1024×1024 transparent foreground — Android adaptive icon
- `splash.png` — e.g. 1284×2778 — shown on launch
- `favicon.png` — 48×48 — web build only

You can generate all of these from `../../logo.png` with any image editor or with Expo's icon tools:

```bash
npx expo-cli generate-icons ./logo.png
```
