# Deploying to Production

Where each piece lives:

| Piece | Hosted on | Why |
|---|---|---|
| Database | [Neon](https://neon.tech) | Managed Postgres, free tier has no time limit and doesn't pause itself |
| Backend API | [Render](https://render.com) | Free tier for a small Node web service |
| Frontend (PWA) | [Vercel](https://vercel.com) | Free tier, automatic HTTPS — this is also what finally makes camera QR scanning and "Add to Home Screen" work for real, without the ngrok workaround from local testing |

No code changes are needed to point the backend at a different database — it
already just reads `DATABASE_URL` from the environment. All three platforms
let you sign up and connect your GitHub repo directly.

## 1. Database — Neon

1. Sign up at neon.tech (GitHub login is fine) and create a new project.
2. Neon shows a connection string immediately. Use the **direct** connection
   (not the "pooled"/PgBouncer one) — Render runs this as a normal persistent
   Node process, not a serverless function, so it doesn't need connection
   pooling and avoids any PgBouncer/prepared-statement quirks with Prisma.
3. Copy that connection string — you'll need it twice: once for Render, once
   for the one-time migrate+seed step below.

## 2. One-time: create tables and seed real data

Do this from your own machine, against the Neon database, before or right
after setting up Render (order doesn't matter, just do it once):

```bash
cd backend
cp .env.example .env
```

Edit `.env`: replace `DATABASE_URL` with the Neon connection string from
step 1. (`JWT_SECRET` can stay as whatever placeholder is there — the seed
script only hashes the owner PIN with bcrypt, it never touches `JWT_SECRET`.
You'll generate a real `JWT_SECRET` for Render in step 3, where it actually
matters.)

```bash
npm install
npm run prisma:deploy     # applies the existing migration to the Neon database
SEED_STORE_NAME="Your Shop's Real Name" \
SEED_STORE_ADDRESS="Your Real Address" \
SEED_OWNER_PIN="pick a real PIN, not 1234" \
npm run prisma:seed
```

This prints a **Store ID** — copy it, you'll need it for Vercel's
`VITE_STORE_ID` in step 4. The owner PIN you set is what unlocks `/admin`
on the deployed app, so don't lose it and don't leave it as `1234`.

Afterward, put your local `.env`'s `DATABASE_URL` back to your local Postgres
(or just delete `.env` — it's gitignored, and `cp .env.example .env` recreates
it with local defaults any time you want to develop locally again).

## 3. Backend — Render

1. Sign up at render.com, connect your GitHub account, and create a new
   **Web Service** from the `zhanbaizh/csarnau` repo.
2. **Root Directory:** `backend` (this is a monorepo — Render needs to know
   to only look inside this folder).
3. **Build Command:** `npm install && npm run build`
   (the `postinstall` script in `package.json` generates the Prisma client
   automatically during `npm install` — no extra step needed.)
4. **Start Command:** `npm run prisma:deploy && npm start`
   (re-running `prisma:deploy` on every boot is safe — it's a no-op once
   migrations are already applied — and means a future schema change just
   needs a `git push`, no manual migration step.)
5. **Environment variables:**
   - `DATABASE_URL` — the same Neon connection string from step 1
   - `JWT_SECRET` — generate one now (`openssl rand -base64 48` or similar)
     and paste it in here. This is the only place it needs to live — nothing
     else needs to match it.
   - Leave `PORT` unset — Render injects its own and the app already reads
     `process.env.PORT`.
6. Deploy. Render gives you a public URL like
   `https://coffee-loyalty-api.onrender.com` — copy it for step 4.

**Free-tier caveat worth knowing:** Render's free web services spin down
after ~15 minutes of no traffic, and the next request wakes it back up with
a 30–50 second delay. For a coffee shop used sporadically through the day,
that means the first stamp after a quiet stretch could feel like the app
froze. Two ways to deal with it, neither required to launch:
- A free uptime pinger (e.g. UptimeRobot) hitting `/health` every ~10 minutes
  keeps it warm, staying within the free tier.
- Render's paid "Starter" plan (~$7/month) removes the spin-down entirely.

## 4. Frontend — Vercel

1. Sign up at vercel.com, import the `zhanbaizh/csarnau` repo as a new
   project.
2. **Root Directory:** `frontend`
3. Framework preset: Vite (should auto-detect; build command `npm run build`,
   output directory `dist` are Vite's defaults).
4. **Environment variables:**
   - `VITE_API_URL` — the Render URL from step 3, e.g.
     `https://coffee-loyalty-api.onrender.com` (no trailing slash)
   - `VITE_STORE_ID` — the Store ID printed by the seed step
5. Deploy. Vercel gives you a `https://....vercel.app` URL — that's the real,
   shareable, installable app.

**Important nuance:** `vite.config.ts`'s dev-server proxy (the thing that let
one `npm run dev` port handle both frontend and backend during local/phone
testing) only applies to `vite dev` — it has no effect on the production
build Vercel serves. In production the frontend calls `VITE_API_URL`
directly, cross-origin, which is why that env var must point at the real
Render URL this time instead of being left empty like in local dev. This
works out of the box because the backend's CORS is already open to any
origin (`app.use(cors())` in `backend/src/app.ts`) — fine for now since every
endpoint that touches real data already requires a valid JWT; tightening
CORS to only allow the Vercel origin is a reasonable hardening step later,
not a blocker now.

## 5. Verify it

Open the Vercel URL on your phone. Camera QR scanning and "Add to Home
Screen" should both work properly now — no ngrok tunnel needed, since this
is genuine HTTPS end to end.
