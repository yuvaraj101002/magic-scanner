# Magic Scanner — App

Expo (React Native + Web) app. **Expo SDK 56** · React 19 · React Native 0.85 · expo-router ·
NativeWind 4 (Tailwind) · Reanimated 4 · react-query + axios.

## Run

### Web (today)

```bash
npm install      # if not already
npm run web      # http://localhost:8088
```

> Runs on **8088** (not Expo's default 8081) — McAfee Agent occupies 8081 on this machine. The
> npm scripts already pass `--port 8088`.

### Phone — Expo Go (recommended)

```bash
npm start        # then scan the QR in the Expo Go app
```

All mandated libraries are Expo-Go-compatible on SDK 56, so no custom dev build is required.

#### Testing on a phone

1. Start the **API** (`cd ../server && npm run dev`) and make sure **MongoDB is reachable**.
2. Phone and PC on the **same WiFi**.
3. `npm start`, open **Expo Go**, scan the QR.
4. The app **auto-detects your PC's LAN IP** from Metro and calls `http://<LAN-IP>:4000`.
   - If your API runs elsewhere, set `EXPO_PUBLIC_API_BASE_URL` in `.env` and restart.
5. The **Scan** tab is live — it asks for camera permission, then scanning a Magic Scanner QR opens
   its viewer in-app (native `expo-camera`; web `html5-qrcode`, which needs https/localhost).
   - In-app scanning decodes the slug+signature and routes internally, so it works even though the
     QR's URL host is `localhost` in dev. (An external camera app would try to open that host and
     fail — set `PUBLIC_BASE_URL` to your LAN IP / domain for QRs meant to be scanned externally.)
   - **iOS Expo Go** has a known barcode bug ([expo#26658](https://github.com/expo/expo/issues/26658));
     if scanning doesn't fire on iOS, use a dev build (`npx expo run:ios`). Android Expo Go is fine.

> **Dev-build fallback:** only needed if a future library requires custom native code (none in
> this spec). Then use `npx expo run:android` / `run:ios` or an EAS dev build instead of Expo Go.

## Environment

`EXPO_PUBLIC_API_BASE_URL` (optional). If unset, the API base is auto-resolved:

- **web:** same hostname as the page, port `4000`
- **native (Expo Go):** the dev machine's LAN IP (read from Metro), port `4000`

## Project structure

```
src/
  app/                       expo-router routes
    _layout.tsx              providers (gesture handler, safe area, react-query), fonts, Stack
    (tabs)/                  Home / Scan / Profile + custom glass tab bar
    create/select-type.tsx   the 7-type picker grid
    create/[type].tsx        per-type create/edit screen (lost_found form is live)
    code/[id].tsx            owner code detail: branded QR, analytics, relay inbox, manage
    q/[slug].tsx             public finder viewer (the signed scan target)
  components/                GlassCard, GradientBackground, PressableScale, AppText, TextField,
                             GradientButton, GlassTabBar, ScanReticle, QRBranded, RelayThread,
                             CodeCard, TypeTile, StateViews, motion
    forms/                   per-type forms (LostFoundForm)
    scanner/                 QrScanner (native expo-camera) + QrScanner.web (html5-qrcode)
  constants/codeTypes.ts     the 7 types: name, accent, gradient, lucide icon (single source)
  hooks/useApi.ts            react-query hooks (health, codes, detail, relay, mutations)
  lib/                       api, owner (X-Owner-Id), queryClient, uuid, form, format, confirm, scan
  schemas/codeForms.ts       client-side Zod form schemas (lost_found)
```

## Design system

Dark-first aurora gradients (`expo-linear-gradient`) + glassmorphism (`expo-blur`), Space Grotesk
(display) / Inter (body) via `expo-font`, generous radii, springy motion (Reanimated 4),
haptics on press (native), and a per-type accent identity shared across cards, the picker, and
viewers.

## Note: moti → Reanimated 4

The spec lists **moti**, but moti is currently incompatible with Reanimated 4 (what SDK 56 ships)
and crashes at runtime. moti is a thin wrapper over Reanimated, so the same declarative
spring/entrance animations are implemented directly on Reanimated 4 — see
[src/components/motion.tsx](src/components/motion.tsx) and
[src/components/ui/PressableScale.tsx](src/components/ui/PressableScale.tsx). If a Reanimated-4-
compatible moti releases later, swapping these is straightforward.

## Build config

- `babel.config.js` — `babel-preset-expo` (with `jsxImportSource: nativewind`) + `nativewind/babel`;
  the **`react-native-worklets/plugin` is last** (Reanimated 4 requirement).
- `metro.config.js` — `withNativeWind(config, { input: './src/global.css' })`.
- `tailwind.config.js` — content globs `./src/**`, `nativewind/preset`, theme tokens + per-type accents.
- Web output is **`single`** (SPA) in `app.json`.
