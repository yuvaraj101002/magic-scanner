# Magic Scanner

Smart, dynamic QR codes with a beautiful, animated UI. One Expo codebase targets
**iOS, Android, and web**; a Node API owns all data (the app never touches MongoDB directly).

A user generates a QR of one of seven _types_ (lost & found, emergency medical, time
capsule, memorial, reveal, storage label, tip/support) and anyone scanning it gets a rich,
type-specific viewer. Codes are **dynamic** (edit the destination after printing) and every
scan is counted.

## Repository layout

```
QR/
├── server/    Node + Express + Mongoose API (TypeScript)
└── mobile/    Expo (React Native + Web) app (TypeScript, expo-router, NativeWind)
```

- **Backend details & API contract:** [server/README.md](server/README.md)
- **App details & mobile testing:** [mobile/README.md](mobile/README.md)

## Prerequisites

- Node 18+ (tested on Node 24)
- A reachable **MongoDB** for live data (see note below)

## Quick start

### 1) API

```bash
cd server
npm install
cp .env.example .env      # then edit values
npm run dev               # http://localhost:4000  (health: /health)
```

### 2) App on web (today)

```bash
cd mobile
npm install               # already installed if you just scaffolded
npm run web               # opens http://localhost:8088
```

> **Port note:** the app runs on **8088**, not Expo's default 8081, because McAfee Agent
> (`macmnsvc.exe`) occupies 8081 on this machine and silently resets connections there. The npm
> scripts already pass `--port 8088`.

The app auto-points at `http://localhost:4000` on web. Health/connection status shows on Home
and Profile.

### 3) App on a phone (tomorrow) — Expo Go

```bash
cd mobile
npm start                 # scan the QR with Expo Go (same WiFi)
```

The app **auto-detects your dev machine's LAN IP** from Metro and calls the API at
`http://<LAN-IP>:4000` — no config needed, as long as the phone and PC are on the same network
and the API is running. See [mobile/README.md](mobile/README.md#testing-on-a-phone) for the full
checklist (and the dev-build fallback).

## Environment

| Where  | Var | Purpose |
| --- | --- | --- |
| server | `MONGODB_URI` | Mongo connection (default `mongodb://localhost:27017/magic_scanner`) |
| server | `SIGN_SECRET` | HMAC key for QR signatures — **set a long random value** |
| server | `PUBLIC_BASE_URL` | Origin used to build the QR URL |
| server | `CORS_ORIGIN` | Allowed origins (default `*`) |
| mobile | `EXPO_PUBLIC_API_BASE_URL` | Optional API override (else auto-resolved) |

> **MongoDB note:** the API boots and serves `/health` even when Mongo is down; data routes then
> return a fast `503` and the app shows a clear state. Start Mongo (`net start MongoDB`, `mongod`,
> Docker, or Atlas) and the server auto-connects.

## Status — Phase 1 (scaffold) ✅

Done in this pass:

- **Backend:** full API (owner CRUD, signed public `/q/:slug` resolve with scan logging + coarse
  geo, time/geo-lock gating, finder/owner relay, uploads, health), per-type Zod validation, HMAC
  signing, placeholder `X-Owner-Id` ownership.
- **App shell:** dark aurora + glassmorphism design system, Space Grotesk / Inter fonts, custom
  animated glass tab bar, **Home / Scan / Profile** tabs, the **7-type picker** with per-type
  accents, themed per-type & code-detail placeholders, React Query + axios client, persistent
  `X-Owner-Id`, and a live connectivity check.

Next phases (built one feature at a time): the `lost_found` vertical slice end-to-end (form →
branded QR → detail → scan → viewer → relay), then the remaining six types, then polish.

## Notable decisions / deviations from the original spec

- **moti → plain Reanimated 4.** moti is currently incompatible with Reanimated 4 (the version
  Expo SDK 56 ships) and crashes at runtime. The same declarative spring/entrance animations are
  implemented directly on Reanimated 4 (`src/components/motion.tsx`, `PressableScale`).
- **Web output = `single` (SPA)** instead of static export — correct for an interactive,
  API-driven, camera-using app and avoids server-prerender pitfalls.
- **Auth is a placeholder** (`X-Owner-Id` header), per the backend spec. Not secure; documented
  swap point to JWT/OTP later.
