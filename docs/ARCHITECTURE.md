# SplitIt Architecture

## Repository Layout

- `/frontend` — Production React 18 + Vite + TypeScript + Tailwind CSS v4 PWA client (`vite-plugin-pwa`). Uses `@supabase/supabase-js` solely for authentication and session management (email/password + 6-digit OTP verification, Google OAuth `/auth/callback`, password recovery, and session storage); all domain data and profile operations go through the FastAPI REST API (`/api/v1`). Implements Direction A (Midnight & Mint) design tokens in [`tokens.css`](file:///home/digant/splitit/frontend/src/styles/tokens.css) and reusable UI primitives (`Button`, `Card`, `Input`, `Sheet`, `Toast`, `Avatar`, `Skeleton`).
- `/backend` — Python FastAPI + Pydantic v2 + SQLAlchemy 2 (async) + Alembic REST API server exposing `/api/v1/health`, `/api/v1/health/db`, `/api/v1/me*` (`GET`, `PATCH`, `POST /avatar`, `GET /export`, `DELETE`), ES256/RS256 Supabase JWKS + verified-email JWT verification (`backend/app/core/auth.py`), in-memory sliding-window rate limiting (`backend/app/core/rate_limit.py`), standardized `{ code, message, details }` error handling, defensive HTTP security headers, and integer-paise money & heap-based debt-simplification arithmetic.
- `/supabase` — Versioned PostgreSQL migrations (`202612080001_initial_schema.sql`, `202612080002_rls_policies.sql`, `202612080003_fix_verify_expense_trigger.sql`, `202612080004_auth_profiles_and_storage.sql`) covering all 12 tables, deferred sum-integrity constraint triggers, confirmed-email `auth.users` -> `public.profiles` trigger (`private.handle_verified_user()`), 5 MB public `avatars` storage bucket policies, dynamic `group_member_balances` SQL view/function, strict Row Level Security policies on every table, and deterministic `seed.sql`.
- `/design` — Phase 0 design comparison (`/compare`) and clickable animated prototype (`/`), plus captured screenshots in `/design/screenshots/`.
- `/docs` — Specification ([`MASTER_PROMPT.md`](file:///home/digant/splitit/docs/MASTER_PROMPT.md)), phase plans, and architectural documentation.
- `/.github/workflows` — CI workflow ([`ci.yml`](file:///home/digant/splitit/.github/workflows/ci.yml)) running `gitleaks`, `ruff`, `mypy`, `pytest`, `pip-audit`, `eslint`, `prettier`, `tsc`, `vitest`, `vite build`, `npm audit`, and Playwright + axe checks.

## Money & Time Invariants

- All monetary amounts are stored strictly as integer paise (`bigint`, `> 0`, `100 paise = ₹1`) and formatted for display using Indian digit grouping (`en-IN`, e.g., `₹1,23,456.50`).
- Equal, percentage (basis points), and share splits use the largest-remainder method so totals always match without losing or creating a paisa.
- Balances are computed dynamically from active expenses (`deleted_at IS NULL`) and settlements, never stored as running totals.
- Timestamps are persisted in UTC (`timestamptz`) and formatted in IST (`Asia/Kolkata`).

## Auth & Profile Security Flow (Phase 2)

1. Email + password signups keep `auth.users.email_confirmed_at` null until the 6-digit OTP or confirmation link succeeds; [`private.handle_verified_user()`](file:///home/digant/splitit/supabase/migrations/202612080004_auth_profiles_and_storage.sql) ensures unverified accounts never receive a `public.profiles` row.
2. Google OAuth returns via `/auth/callback`, exchanges the session, and syncs verified profile details (`full_name`, Google `avatar_url`) automatically.
3. FastAPI verifies `Authorization: Bearer <token>` signatures against Supabase's `ES256`/`RS256` JWKS endpoint (`JWKSProvider` with TTL cache), confirms verified-email status against `auth.users`, and auto-provisions/updates the caller's `profiles` row cleanly on first request.
4. Profile photos uploaded via `POST /api/v1/me/avatar` validate size (`<= 5 MB`) and image magic headers/types (JPG, PNG, WebP) before uploading to the `avatars` Storage bucket.
5. `DELETE /api/v1/me` removes the user's Supabase Auth account when they have no financial history, or anonymizes their profile PII (`Deleted User`) when linked to immutable ledger records.
