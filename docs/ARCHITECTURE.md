# SplitIt Architecture

## Repository Layout

- `/frontend` — Production React 18 + Vite + TypeScript + Tailwind CSS v4 PWA client (`vite-plugin-pwa`). Uses `@supabase/supabase-js` solely for authentication and session management (email/password + 6-digit OTP verification, Google OAuth `/auth/callback`, password recovery, and session storage); all domain data and profile operations go through the FastAPI REST API (`/api/v1`). Implements Direction A (Midnight & Mint) design tokens in [`tokens.css`](file:///home/digant/splitit/frontend/src/styles/tokens.css), reusable UI primitives (`Button`, `Card`, `Input`, `Sheet`, `Toast`, `Avatar`, `Skeleton`), and views for Dashboard, Groups, Group Detail (`Expenses` with search/filters + `Members` + `Invites` + `Overview`), Invite Join (`/join/:code`), 1:1 Friends, Expense Detail (`/expenses/:expenseId` with receipt lightbox & comments), and Activity feed (`/activity`).
- `/backend` — Python FastAPI + Pydantic v2 + SQLAlchemy 2 (async) + Alembic REST API server exposing `/api/v1/health`, `/api/v1/health/db`, `/api/v1/me*`, `/api/v1/groups*`, `/api/v1/invites*`, `/api/v1/friends*`, `/api/v1/expenses*` (multi-payer, 4 split types, idempotent creation, private receipts, soft-delete/restore, comments, cursor pagination + IST filters), and `/api/v1/activity`, backed by ES256/RS256 Supabase JWKS verification (`backend/app/core/auth.py`), shared image validation (`backend/app/core/media.py`), sliding-window rate limiting (`backend/app/core/rate_limit.py`), standardized `{ code, message, details }` errors, security headers, and integer-paise money & balance engines.
- `/supabase` — Versioned PostgreSQL migrations (`202612080001_initial_schema.sql` through `202612090006_phase4_receipts_and_expense_indexes.sql`) covering all 12 tables, deferred sum-integrity constraint triggers, confirmed-email `auth.users` -> `public.profiles` trigger (`private.handle_verified_user()`), 5 MB public `avatars` & private `receipts` storage buckets, dynamic `group_member_balances` SQL view/function, partial active uniqueness & keyset cursor indexes, strict Row Level Security policies on every table, and deterministic `seed.sql`.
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

## Groups, Invites & Friends Flow (Phase 3)

1. Groups (`POST /api/v1/groups`, `GET /api/v1/groups`, `GET /api/v1/groups/{id}`, `PATCH /api/v1/groups/{id}`) automatically insert the creator as an `admin` in `group_members`, compute per-group net paise & total spend via [`balances.py`](file:///home/digant/splitit/backend/app/domain/balances.py), and enforce RBAC (`admin` required for rename, archive/unarchive, member role changes/removal, and invite creation/revocation).
2. Shareable invite links (`POST /api/v1/groups/{id}/invites`, `GET /api/v1/invites/{code}`, `POST /api/v1/invites/{code}/join`) generate 12-character invite tokens and optional email invites; joining reactivates prior soft-deleted memberships cleanly and redirects unauthenticated visitors back to `/join/:code` after login or OTP signup.
3. Leaving or removing a group member checks `net_paise == 0` in that group and prevents leaving as the sole remaining `admin` while other active members exist (`last_admin`), while `DELETE /api/v1/me` verifies zero net balance across both group ledgers and 1:1 non-group balances.
4. Direct friendships (`/api/v1/friends*`) normalize requester/addressee ordering with a partial unique index on active pairs, auto-accept reciprocal pending requests, emit recipient notifications, compute 1:1 direct (`group_id IS NULL`) balances alongside group ledgers, and block removal of accepted friends with non-zero direct balance.

## Expenses, Receipts, Comments & Activity Flow (Phase 4)

1. Expenses (`POST /api/v1/expenses`, `PATCH /api/v1/expenses/{id}`) accept group or 1:1 accepted-friend scopes (requiring unarchived groups), enforce `Idempotency-Key` deduplication, validate multi-payer sums (`sum(payers) == amount_paise`), distribute **Equal**, **Exact**, **Percentage (`10000` bp)**, and **Shares** splits using exact integer-paise largest-remainder arithmetic ([`money.py`](file:///home/digant/splitit/backend/app/core/money.py) + [`expenseMoney.ts`](file:///home/digant/splitit/frontend/src/lib/expenseMoney.ts)), and reconcile child rows in-place on edit without unique-pair collisions.
2. Receipt photos (`POST/DELETE /api/v1/expenses/{id}/receipt`) validate JPEG/PNG/WebP `<= 5 MB` payloads via shared [`media.py`](file:///home/digant/splitit/backend/app/core/media.py), upload to the private `receipts` bucket (`public = false`), and serve via short-lived backend-signed download URLs only to verified participants.
3. Deleting an expense (`DELETE /api/v1/expenses/{id}`) soft-deletes `expenses.deleted_at` while preserving active split snapshots so `POST /api/v1/expenses/{id}/restore` (triggered from the UI `Undo` toast or detail banner) cleanly restores prior splits and balances.
4. Comments (`/api/v1/expenses/{id}/comments*`) and the cursor-paginated `(created_at DESC, id DESC)` Activity feed (`/api/v1/activity`) aggregate both group events and 1:1 non-group expense events in UTC with IST (`Asia/Kolkata`) display and filtering.
