# SplitIt

Mobile-first, installable expense-splitting web app in Indian Rupees (`₹`).

> **Current Status:** Phase 5 — Overall & Group Balances, Simplify Debts (Heap vs Pairwise), Separate Cash & UPI Settlements with `upi://pay` Deep Links, Undo/Restore, Group Totals & In-App Notifications.

## Repository Layout

- `/frontend` — React 18 + Vite + strict TypeScript + Tailwind CSS v4 PWA client, Direction A component library, and routes for `/welcome`, `/signup` (email + password + 6-digit OTP verification), `/login`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/dashboard` (`Owed to you` / `You owe`), `/groups`, `/groups/:groupId` (Expenses with search/category/IST date filters, Balances with Simplify debts toggle + settle-up plan, Totals, Members, Invites, Overview), `/join/:code`, `/activity`, `/friends` (1:1 expenses & settlements), `/notifications`, `/expenses/:expenseId`, `/settings` (profile, avatar upload, UPI ID, System/Light/Dark mode, password change, JSON export, account deletion), `/privacy`, `/terms`, and `/foundation`.
- `/backend` — Python FastAPI + Pydantic v2 + SQLAlchemy 2 (async) + Alembic API server with `/api/v1/health`, `/api/v1/health/db`, `/api/v1/me*`, `/api/v1/groups*` (including `/settle-up-plan`), `/api/v1/invites*`, `/api/v1/friends*`, `/api/v1/expenses*`, `/api/v1/balances`, `/api/v1/settlements*`, `/api/v1/notifications*`, `/api/v1/activity`, ES256 JWKS auth, rate limiting, and integer-paise money engine.
- `/supabase` — PostgreSQL schema migrations (12 tables, triggers, verified-user profile trigger, public `avatars` & private `receipts` storage buckets, dynamic balance view, partial active uniqueness & keyset cursor indexes), Row Level Security policies, and `seed.sql`.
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

Apply the SQL migrations in `/supabase/migrations/` in order (`0001` through `0007`) and optionally [`supabase/seed.sql`](supabase/seed.sql) to your dedicated Supabase project.

- For **6-digit email OTP verification**, ensure your Supabase Dashboard **Authentication -> Emails -> Confirm signup** template renders `{{ .Token }}` (and keep `Confirm email` enabled so unverified signups cannot access `/dashboard`).
- Add redirect URLs for both local dev (`http://localhost:5173/auth/callback`, `http://localhost:5173/reset-password`) and your production origin under **Authentication -> URL Configuration**.
