# Coffee Loyalty API

Backend for the digital stamp card. Implements the workflow and data model in
[`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md): customer accounts,
staff/owner logins, stamps, redemptions, and a basic owner dashboard API.

## Stack

Node.js + TypeScript, Express, Prisma ORM, PostgreSQL. See the architecture
doc for the reasoning.

## Running it locally

```bash
cp .env.example .env        # then edit JWT_SECRET at minimum
npm install
docker compose up -d        # starts Postgres on localhost:5432
npm run prisma:migrate      # creates the tables
npm run prisma:seed         # creates one store, one program, one owner login
npm run dev                 # starts the API on http://localhost:3000
```

The seed script prints the store ID and owner PIN it created — you'll need
the store ID for staff logins and the `/stores/:id/programs` endpoint.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Run the API with auto-reload |
| `npm run build` / `npm start` | Compile to `dist/` and run the compiled output |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run unit tests (no database needed) |
| `npm run prisma:migrate` | Apply schema changes to the database |
| `npm run prisma:seed` | Re-run the seed script |

## API surface (MVP)

| Endpoint | Auth | Purpose |
|---|---|---|
| `POST /auth/signup` | — | Create a customer account |
| `POST /auth/login` | — | Customer login |
| `POST /auth/staff/login` | — | Staff/owner login (storeId + PIN) |
| `GET /stores/:id/programs` | — | Active loyalty program(s) for a store |
| `GET /customers/me/card?storeId=` | Customer | Stamp count + rotating QR token |
| `POST /stamps` | Staff | Add a stamp (`{ qrToken, idempotencyKey }`) |
| `POST /redemptions` | Staff | Redeem a free coffee (`{ qrToken }`) |
| `GET /admin/stats` | Owner | Visit/redemption counts |
| `GET /admin/customers` | Owner | Every customer's card status |
| `POST /admin/programs` | Owner | Change stamps-required / reward text |

Staff and admin routes expect `Authorization: Bearer <token>` from the
relevant login response. The QR token a customer's app displays expires in
`QR_TOKEN_TTL_SECONDS` (60s by default) — that's what keeps a screenshot from
being reused after the fact.

## What's deliberately not here yet

Per the architecture doc's phased roadmap: web push notifications, Redis-backed
rate limiting (the daily stamp cap currently just queries Postgres, which is
fine at this scale), multi-store support (the schema already allows it),
and any payment/ordering integration. The customer-facing PWA and staff/owner
web dashboard that call this API also aren't built yet — this is the backend
only.
