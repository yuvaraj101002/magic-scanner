# Magic Scanner — API

Node + Express + Mongoose (TypeScript). Creates/edits/lists smart QR codes of seven types and
resolves a scanned code into a public, type-safe viewer payload. Signs each code (HMAC) so codes
can't be forged, counts scans with coarse geo, and relays finder↔owner messages without exposing
personal contact details.

## Stack

Express 4 · Mongoose 8 · Zod · geoip-lite · helmet · cors · express-rate-limit · multer · nanoid
· Node `crypto` (HMAC). Dev runner: `tsx`.

## Run

```bash
npm install
cp .env.example .env     # edit SIGN_SECRET etc.
npm run dev              # tsx watch -> http://localhost:4000
# or
npm run build && npm start
npm run typecheck        # tsc --noEmit
```

### MongoDB

The server **boots even if Mongo is down** (so `/health` works); DB-backed routes then return
`503 Database unavailable`. It retries the connection every 5s and connects automatically once
Mongo is reachable.

Start MongoDB any of these ways:

- Windows service: `net start MongoDB`
- Binary: `mongod --dbpath <path>`
- Docker: `docker run -d -p 27017:27017 --name mongo mongo:7`
- Atlas: set `MONGODB_URI` to your cluster string

## Environment (`.env`)

```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/magic_scanner
SIGN_SECRET=<long-random-string>     # HMAC key — REQUIRED before real use
PUBLIC_BASE_URL=http://localhost:8081 # used to build the QR URL
CORS_ORIGIN=*                         # tighten before launch
UPLOAD_DIR=./uploads
```

## Endpoints

### Owner (require `X-Owner-Id` header)

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| POST | `/codes` | `{ type, title, payload }` | validates payload per type; makes slug+sig; returns Code + `qrUrl` |
| GET | `/codes` | — | this owner's codes, newest first |
| GET | `/codes/:id` | — | Code + `{ scanCount, lastScannedAt, recentScans }` |
| PATCH | `/codes/:id` | `{ title?, payload?, status? }` | re-validates payload if present (dynamic edit) |
| DELETE | `/codes/:id` | — | `204` |
| GET | `/codes/:id/relay` | — | finder/owner messages for this code |
| POST | `/codes/:id/relay` | `{ body }` | owner reply |

### Public (no header)

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/q/:slug?s=:sig&lat=&lng=` | verify sig (else 404); status gate; **time/geo-lock** for capsules; increments scan + logs coarse geo; returns sanitized payload |
| POST | `/q/:slug/relay` | finder message (`lost_found`, `memorial` only) |

### Misc

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/uploads` | multipart field `file` → `{ url }` (local disk, MVP) |
| GET | `/health` | `{ ok: true }` (no DB dependency) |

## Signing (`lib/sign.ts`)

- `sign(slug) = base64url(HMAC_SHA256(SIGN_SECRET, slug)).slice(0,16)`
- QR encodes `${PUBLIC_BASE_URL}/q/${slug}?s=${sig}`
- On resolve, the sig is recomputed and compared in constant time; a mismatch or missing sig
  returns `404` (never leaks that the slug exists).

## Per-type payloads (`schemas/payloads.ts`)

Validated with Zod on create **and** edit; unknown types/extra keys are rejected. Shapes:
`lost_found`, `ice_medical`, `time_capsule`, `memorial`, `ar_reveal`, `storage_label`,
`tip_support` (see the file).

## Security note — temporary ownership model

> **`X-Owner-Id` is spoofable and NOT secure.** It exists only so the app works pre-auth: the
> client generates a UUID once, stores it on-device, and sends it as `X-Owner-Id` on owner routes.
> The server scopes "my codes" by that id (`middleware/resolveOwner.ts`).
>
> **Before any real launch, replace `resolveOwner` with JWT/OTP auth.** That middleware is the
> single integration point, so the swap is contained. Do not store sensitive personal data under
> this model in production.

Public sanitization (`lib/sanitize.ts`) strips owner-private fields before returning public
payloads; `ownerId`, `sig`, and raw relay identities are never returned. Public routes are
rate-limited (60/min/IP; relay posts 10/min/IP).
