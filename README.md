# Coffee Loyalty App

Digital replacement for a paper coffee-shop stamp card: customers earn a stamp
per coffee purchased and get a free coffee after reaching the reward
threshold.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the workflow, backend
architecture draft, data model, and API design.

The backend API lives in [backend/](backend/), the web app (customer PWA +
staff register view + owner dashboard) lives in [frontend/](frontend/) — see
each README for setup and run instructions, including how to test on a phone.
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for deploying to production
(Neon + Render + Vercel).

Status: MVP implemented end-to-end and verified against a live backend —
signup, staff PIN login, scan-and-stamp, reward unlocking at the 9th stamp,
redemption, and the owner dashboard all work through the real UI, including
through the frontend's dev-server proxy (so phone testing only needs one
server exposed, not two). Not yet built: web push notifications, multi-store
support.
