# Coffee Loyalty App — Architecture & Workflow Draft (v0.2)

Status: **design locked for MVP** — key decisions below, ready to move into implementation.

## 1. Goal

Digitize the paper loyalty card: customer buys coffee → gets a stamp → after 9 stamps,
the 10th coffee is free. Make it effortless for the customer (no lost paper card),
fast for the barista (few seconds per transaction), and give the owner visibility
into usage without manual counting.

## 1.1 MVP Decisions

| Decision | Choice |
|---|---|
| Reward rule | 9 paid stamps → 10th coffee free (`stamps_required = 10`, counting from 0) |
| Platform | Web app / PWA first (installable from a link/QR, no app-store review, fastest to ship) |
| Customer identification | Account + personal QR code (customer creates an account, app displays a rotating QR the register scans) |
| Locations | Single shop for MVP — data model still separates `store`/`program` so multi-location is a config change later, not a rewrite |

## 2. Roles

| Role | Needs |
|---|---|
| **Customer** | See their stamp progress, get a stamp on purchase, redeem free coffee, get notified when a reward is ready |
| **Staff (barista)** | Add a stamp in ~2 taps, redeem a reward, can't fake/duplicate stamps |
| **Owner/Admin** | Configure reward rules, see analytics (repeat visits, redemption rate), manage staff & stores, spot abuse |

## 3. Core Workflow

### 3.1 Earning a stamp

```mermaid
sequenceDiagram
    participant C as Customer
    participant S as Staff (tablet/app)
    participant API as Backend API
    participant DB as Database
    participant N as Notification Service

    C->>S: Shows personal QR code (from account) at checkout
    S->>API: POST /stamps {customer_id, store_id, staff_id}
    API->>DB: Validate customer + active loyalty program
    API->>DB: Insert stamp, recompute card progress
    alt Card reaches reward threshold
        API->>DB: Mark reward available
        API->>N: "Free coffee unlocked!" push/SMS
        N-->>C: Notification
    else Not yet full
        API-->>S: Updated count (e.g. 7/10)
    end
    API-->>S: Confirmation
    S-->>C: Updated card shown on their phone
```

### 3.2 Redeeming a reward

```mermaid
sequenceDiagram
    participant C as Customer
    participant S as Staff
    participant API as Backend API
    participant DB as Database

    C->>S: "I'd like to redeem my free coffee"
    S->>API: POST /redemptions {customer_id, store_id}
    API->>DB: Check reward is actually available (server-side, not trusted from client)
    API->>DB: Deduct stamps / reset cycle, log redemption
    API-->>S: Approved
    S-->>C: Free coffee served
```

Key rule: **the server is the source of truth for "is a reward available."** The
staff app just displays what the API says — it never lets a barista manually
mark a reward as available, which closes an obvious fraud path.

## 4. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Clients
        MA["Customer Mobile App / PWA"]
        SA["Staff View (tablet/web, at register)"]
        OA["Owner Admin Dashboard"]
    end

    subgraph Backend
        GW["API Gateway / REST API"]
        AUTH["Auth Service"]
        LOY["Loyalty Engine\n(stamps, rewards, rules)"]
        NOTIF["Notification Service"]
        ADMIN["Admin / Analytics Service"]
    end

    DB[("PostgreSQL")]
    CACHE[("Redis\n(sessions, rate limiting)")]
    PUSH["FCM / APNs (push)"]
    SMS["Twilio (SMS, optional)"]

    MA -- "HTTPS + JWT" --> GW
    SA -- "HTTPS + JWT" --> GW
    OA -- "HTTPS + JWT" --> GW

    GW --> AUTH
    GW --> LOY
    GW --> ADMIN
    LOY --> NOTIF
    AUTH --> DB
    LOY --> DB
    ADMIN --> DB
    LOY --> CACHE
    NOTIF --> PUSH
    NOTIF --> SMS
```

## 5. Data Model (draft)

```mermaid
erDiagram
    STORE ||--o{ LOYALTY_PROGRAM : defines
    STORE ||--o{ STAFF : employs
    STORE ||--o{ STAMP : records
    CUSTOMER ||--o{ STAMP : earns
    CUSTOMER ||--o{ REDEMPTION : redeems
    CUSTOMER ||--o{ PUNCH_CARD : owns
    LOYALTY_PROGRAM ||--o{ PUNCH_CARD : governs
    PUNCH_CARD ||--o{ STAMP : accumulates
    STAFF ||--o{ STAMP : issues
    STAFF ||--o{ REDEMPTION : approves

    CUSTOMER {
        uuid id PK
        string name
        string phone UK
        string email
        datetime created_at
    }
    STORE {
        uuid id PK
        string name
        string address
    }
    STAFF {
        uuid id PK
        uuid store_id FK
        string name
        string role
        string pin_hash
    }
    LOYALTY_PROGRAM {
        uuid id PK
        uuid store_id FK
        int stamps_required
        string reward_description
        boolean active
    }
    PUNCH_CARD {
        uuid id PK
        uuid customer_id FK
        uuid program_id FK
        int current_stamps
        int cycle_number
    }
    STAMP {
        uuid id PK
        uuid customer_id FK
        uuid store_id FK
        uuid staff_id FK
        uuid punch_card_id FK
        datetime created_at
    }
    REDEMPTION {
        uuid id PK
        uuid customer_id FK
        uuid store_id FK
        uuid staff_id FK
        int stamps_used
        datetime redeemed_at
    }
```

`PUNCH_CARD` is separated from `LOYALTY_PROGRAM` so the app supports multiple
stores/programs and so a customer's history survives across reward cycles
(`cycle_number` increments each time a card is redeemed, instead of deleting
history).

## 6. API Draft (REST)

| Endpoint | Who | Purpose |
|---|---|---|
| `POST /auth/signup` | Customer | Create account (email/password or magic link) |
| `POST /auth/login` | Customer | Log in, issue JWT |
| `POST /auth/staff/login` | Staff | PIN/password login on store device |
| `GET /customers/me/card` | Customer | Current stamp count + rotating QR token to show at register |
| `POST /stamps` | Staff | Add a stamp for a customer (idempotency key to avoid double-tap) |
| `POST /redemptions` | Staff | Redeem a reward (server validates eligibility) |
| `GET /stores/:id/programs` | Any | Active loyalty program rules |
| `GET /admin/stats` | Owner | Visits, redemption rate, active customers |
| `GET /admin/customers` | Owner | Customer list + card status |
| `POST /admin/programs` | Owner | Configure stamps-required, reward, promotions |

## 7. Tech Stack (MVP)

- **Backend:** Node.js + TypeScript (NestJS or Express), REST API, Prisma ORM
- **Database:** PostgreSQL (needs real transactional integrity for stamps/redemptions)
- **Cache/rate-limit:** Redis (prevents stamp-spamming, session storage)
- **Customer app:** PWA (React) — installable to home screen, shows personal rotating QR + stamp count. Same codebase can be wrapped with Capacitor for app stores later if wanted, without a rewrite.
- **Staff view:** Simple responsive web page, works on any tablet at the register — no native app needed
- **Owner dashboard:** Web (same React codebase, admin routes)
- **Notifications:** Web Push (works with a PWA) + email as fallback; SMS (Twilio) can be added later if needed
- **Hosting (MVP):** Docker containers on Railway/Render/Fly.io; can move to AWS later if it grows
- **Auth:** Account-based login (email + password or magic link) for customers; PIN login for staff

## 8. Fraud / Edge Cases to Handle

- Staff-only auth required to add a stamp (never trust a client-submitted "stamp me")
- Idempotency key on `POST /stamps` so a double-tap or network retry doesn't grant two stamps
- Rate limit: max N stamps per customer per store per day
- Reward eligibility computed server-side at redemption time, not cached on the client
- Audit trail: every stamp/redemption records which staff member issued it
- QR code shown by the customer app should rotate/expire (short-lived token) rather than being a static image, so a screenshot can't be shared/reused

## 9. Phased Roadmap

- **Phase 1 (MVP):** single store, customer PWA showing QR + stamp count, staff web view to scan/add stamp & redeem, basic owner dashboard
- **Phase 2:** web push notifications, multi-store support, promotions/tiers, analytics
- **Phase 3:** POS/payment integration, online ordering, marketing campaigns, native app wrapper if warranted

## 10. Remaining Open Questions

- Should payments/ordering be in scope at any point, or does this stay loyalty-only and integrate with an existing POS/payment flow?
- Any existing branding (name, colors, logo) to carry into the app?
- Preferred hosting/cloud vendor, or defer to the suggestion above?
- Who scans the QR code in practice — a phone camera via the staff web view, or a dedicated barcode scanner at the register?
