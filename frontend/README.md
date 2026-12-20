# Coffee Loyalty Web App

The customer PWA, staff register view, and owner dashboard — one React app,
three sets of routes, matching [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md)'s
"same codebase, admin routes" approach.

## Stack

React + TypeScript + Vite, `react-router-dom` for routing, `qrcode.react` to
render the customer's rotating QR code, `html5-qrcode` for the staff camera
scanner (with a manual code-entry fallback — see "Who scans the QR" in the
architecture doc's open questions, not decided yet, so both paths work).
`vite-plugin-pwa` makes the customer view installable to a phone home screen.

The dev server proxies `/auth`, `/customers`, `/stamps`, `/redemptions`,
`/stores`, `/admin` straight to the backend on `localhost:3000` (see
`vite.config.ts`) — frontend and backend share one origin, so there's no CORS
config to get right, and only one server needs to be reachable to test on a
phone.

## Running it locally

Needs the backend running first (see `../backend/README.md`).

```bash
cp .env.example .env.local
npm install
npm run dev                  # http://localhost:5173
```

## Testing on your phone

Browsers only allow camera access and full PWA install on `https://` or
`localhost` — a phone hitting your laptop's plain `http://` LAN address can
load the app, but the camera scanner and "Add to Home Screen" won't fully
work. Two options:

**Same wifi, quick, camera won't work:** `vite.config.ts` already binds to
`0.0.0.0` (`server.host: true`), so just find your laptop's LAN IP
(`ipconfig getifaddr en0` on a Mac, or System Settings → Wi-Fi → Details) and
open `http://<that-ip>:5173` on your phone, same wifi network. Use "Enter
code" instead of the camera scanner on the staff register page.

**Full experience incl. camera + install, any network:** tunnel the dev
server over HTTPS with ngrok:

```bash
npx ngrok http 5173
```

Open the `https://....ngrok-free.app` URL it prints — on your phone, over
wifi or cellular. Camera scanning and "Add to Home Screen" work fully since
it's real HTTPS, and the proxy means the backend doesn't need its own tunnel.

## Routes

| Path | Who | Purpose |
|---|---|---|
| `/signup`, `/login` | Customer | Create account / log in |
| `/card` | Customer | Stamp progress + rotating QR code |
| `/staff/login` | Staff | PIN login |
| `/staff/register` | Staff | Scan a customer, add a stamp or redeem |
| `/admin` | Owner only | Stats, customer list, reward-rule config |

Customer and staff sessions are independent (separate localStorage keys,
separate JWTs) — a phone can be logged in as a customer while a nearby
tablet is logged in as staff, no conflict.

## What's deliberately not here yet

Web push notifications ("reward unlocked" while the app is closed), a store
picker (single-store MVP hardcodes `VITE_STORE_ID`), and any offline/queued
scanning if the register loses connectivity mid-rush. All phase-2 items per
the architecture doc's roadmap.
