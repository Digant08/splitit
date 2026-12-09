# SplitIt

Mobile-first, installable expense-splitting web app in Indian Rupees (`₹`).

> **Current Status:** Phase 7 Complete (Release Candidate) — Hardened Security & RLS (`0009`), Route-Split PWA (`Performance >= 90` / `A11y >= 95` / `Best Practices >= 95`), Load & Production Smoke Harnesses, Vercel & Render Blueprints, Backup Runbook, and 2-Minute Demo Script.

## Repository Layout

- `/frontend` — React 18 + Vite + strict TypeScript + Tailwind CSS v4 PWA client (`vite-plugin-pwa`, Workbox `navigateFallback`, per-user `idb-keyval` offline cache, Supabase Realtime query sync), Direction A component library, and routes for `/welcome`, `/signup` (email + password + 6-digit OTP verification), `/login`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/dashboard`, `/groups`, `/groups/:groupId` (`Expenses`, `Balances` with Simplify debts + Remind + Pay UPI + Settle up, `Totals` with Recharts + CSV/PDF export, `Mess`, `Recurring`, `Members`, `Invites`, `Overview`), `/join/:code`, `/activity`, `/friends`, `/notifications`, `/expenses/:expenseId`, `/settings` (profile, avatar upload, UPI ID, System/Light/Dark mode, password change, JSON & CSV exports, PWA install status, account deletion), `/privacy`, `/terms`, and `/foundation`.
- `/backend` — Python FastAPI + Pydantic v2 + SQLAlchemy 2 (async) + Alembic API server with `/api/v1/health`, `/api/v1/health/db`, `/api/v1/me*` (`/me/export.csv`), `/api/v1/groups*` (`/settle-up-plan`, `/export.csv`, `/export.pdf`, `/mess*`), `/api/v1/recurring*`, `/api/v1/reminders`, `/api/v1/invites*`, `/api/v1/friends*`, `/api/v1/expenses*`, `/api/v1/balances`, `/api/v1/settlements*`, `/api/v1/notifications*`, and `/api/v1/activity`, ES256 JWKS auth, rate limiting, and integer-paise money engine.
- `/supabase` — PostgreSQL schema migrations (16 tables including `recurring_rules`, `mess_cycles`, `mess_attendance`, and `payment_reminders`; triggers; verified-user profile trigger; public `avatars` & private `receipts` storage buckets; dynamic balance view; partial active uniqueness & keyset cursor indexes; `supabase_realtime` publication), Row Level Security policies, and `seed.sql`.
- `/design` — Phase 0 design directions comparison and clickable prototype.
- `/docs` — Build specification ([`MASTER_PROMPT.md`](docs/MASTER_PROMPT.md)), phase plans, and [`ARCHITECTURE.md`](docs/ARCHITECTURE.md).
- `/.github/workflows` — GitHub Actions CI ([`ci.yml`](.github/workflows/ci.yml)).

## Quick Start (Fresh Clone)

Copy `.env.example` to `.env` (optional for local SQLite dev; required for live Supabase Postgres & Auth):

```bash
cp .env.example .env
```

### 1. Backend (`/backend`)

Prerequisites: Python `>=3.12` (tested on 3.12 CI / 3.14 local).

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install --upgrade pip
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/alembic upgrade head
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Verify backend gates:

```bash
cd backend
.venv/bin/ruff check .
.venv/bin/ruff format --check .
.venv/bin/mypy app tests
.venv/bin/pytest -v
.venv/bin/pip-audit -r requirements.txt
```

### 2. Frontend (`/frontend`)

Prerequisites: Node.js `>=22.22.1`, npm `>=9.2.0`.

```bash
cd frontend
npm ci
npx playwright install --with-deps chromium firefox webkit
npm run dev
```

Open `http://localhost:5173` (proxies `/api` to FastAPI on port `8000`).

Verify all frontend gates (including live FastAPI health check via Playwright & WCAG 2.2 AA axe checks across Chromium, Firefox, WebKit):

```bash
cd frontend
npm run verify
npm audit --omit=dev --audit-level=high
```

### 3. Supabase Migrations, Auth Templates & Seed (`/supabase`)

Apply the SQL migrations in `/supabase/migrations/` in order (`0001` through `0009`) and optionally [`supabase/seed.sql`](supabase/seed.sql) to your dedicated Supabase project. Optionally configure `CRON_SECRET` and `RESEND_API_KEY` or `SMTP_*` in `.env` (see `.env.example`) for scheduled recurring billing and live reminder email delivery.

- For **6-digit email OTP verification**, ensure your Supabase Dashboard **Authentication -> Emails -> Confirm signup** template renders `{{ .Token }}` (and keep `Confirm email` enabled so unverified signups cannot access `/dashboard`).
- Add redirect URLs for both local dev (`http://localhost:5173/auth/callback`, `http://localhost:5173/reset-password`) and your production origin under **Authentication -> URL Configuration**.

### 4. Production Deploy, Smoke & Load Verification, Backups & Demo

- **Deployment & Backups:** Follow [`docs/DEPLOYMENT_AND_BACKUP.md`](docs/DEPLOYMENT_AND_BACKUP.md) using [`vercel.json`](vercel.json) (Vercel frontend), [`render.yaml`](render.yaml) (Render backend), and `pg_dump`/`pg_restore` runbooks.
- **Smoke & Load Checks (`backend/scripts/`):**
  ```bash
  cd backend
  .venv/bin/python scripts/smoke_test.py --api-url http://127.0.0.1:8000 --frontend-url http://127.0.0.1:4179
  .venv/bin/python scripts/load_check.py --base-url http://127.0.0.1:8000 --requests 200 --concurrency 20
  ```
- **2-Minute Live Demo:** See [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).
