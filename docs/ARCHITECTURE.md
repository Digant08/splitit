# SplitIt Architecture

## Repository Layout

- `/frontend` — Production React 18 + Vite + TypeScript + Tailwind CSS v4 PWA client (`vite-plugin-pwa`). Uses `@supabase/supabase-js` solely for authentication and session management; all domain data and health probes go through the FastAPI REST API (`/api/v1`). Implements Direction A (Midnight & Mint) design tokens in [`tokens.css`](file:///home/digant/splitit/frontend/src/styles/tokens.css) and reusable UI primitives (`Button`, `Card`, `Input`, `Sheet`, `Toast`, `Avatar`, `Skeleton`).
- `/backend` — Python FastAPI + Pydantic v2 + SQLAlchemy 2 (async) + Alembic REST API server exposing `/api/v1/health`, `/api/v1/health/db`, standardized `{ code, message, details }` error handling, defensive HTTP security headers, and integer-paise money & heap-based debt-simplification arithmetic.
- `/supabase` — Versioned PostgreSQL migrations (`202612080001_initial_schema.sql`, `202612080002_rls_policies.sql`) covering all 12 tables, deferred sum-integrity constraint triggers, dynamic `group_member_balances` SQL view/function, strict Row Level Security policies on every table, and deterministic `seed.sql`.
- `/design` — Phase 0 design comparison (`/compare`) and clickable animated prototype (`/`), plus captured screenshots in `/design/screenshots/`.
- `/docs` — Specification ([`MASTER_PROMPT.md`](file:///home/digant/splitit/docs/MASTER_PROMPT.md)), phase plans, and architectural documentation.
- `/.github/workflows` — CI workflow ([`ci.yml`](file:///home/digant/splitit/.github/workflows/ci.yml)) running `gitleaks`, `ruff`, `mypy`, `pytest`, `pip-audit`, `eslint`, `prettier`, `tsc`, `vitest`, `vite build`, `npm audit`, and Playwright + axe checks.

## Money & Time Invariants

- All monetary amounts are stored strictly as integer paise (`bigint`, `> 0`, `100 paise = ₹1`) and formatted for display using Indian digit grouping (`en-IN`, e.g., `₹1,23,456.50`).
- Equal, percentage (basis points), and share splits use the largest-remainder method so totals always match without losing or creating a paisa.
- Balances are computed dynamically from active expenses (`deleted_at IS NULL`) and settlements, never stored as running totals.
- Timestamps are persisted in UTC (`timestamptz`) and formatted in IST (`Asia/Kolkata`).
