# Phase 1 Plan — Foundation

**Goal:** Build the production repository foundation across `/frontend`, `/backend`, `/supabase`, and `/.github/workflows`, including CI, pinned tooling, PostgreSQL/Supabase schema migrations + Row Level Security + seed data, FastAPI health checks & integer-paise money engine, and Direction A design tokens implemented as real reusable UI primitives (`Button`, `Card`, `Input`, `Sheet`, `Toast`, `Avatar`, `Skeleton`).

## Steps

1. **Planning & Architecture Baseline:**
   - Write this Phase 1 plan, update `ASSUMPTIONS.md`, `docs/ARCHITECTURE.md`, `.env.example`, and `.gitignore`.
2. **Supabase Schema, RLS & Seed (`/supabase`):**
   - Author SQL migrations for all 12 tables (`profiles`, `groups`, `group_members`, `invites`, `friendships`, `expenses`, `expense_payers`, `expense_splits`, `settlements`, `comments`, `activity_log`, `notifications`) with integer-paise `BIGINT` amounts, `> 0` checks, foreign keys, `created_at`/`updated_at`/`deleted_at` columns, FK & `(group_id, occurred_at)` indexes, transactional sum integrity triggers, and dynamic SQL balance calculation functions/views.
   - Enable Row Level Security on every table with least-privilege `authenticated` policies.
   - Add deterministic demo `seed.sql`.
3. **Backend Foundation (`/backend`):**
   - Scaffold Python FastAPI + Pydantic v2 + SQLAlchemy 2 async + Alembic migrations.
   - Implement settings, structured error schema (`code`, `message`, `details`), security headers middleware, CORS, integer-paise money & debt-simplification module, ORM models, initial Alembic migration, and `/api/v1/health` + `/api/v1/health/db` endpoints.
   - Add `pytest` + `hypothesis` property-based tests proving zero-sum balances, exact split totals, and debt simplification invariants, plus Alembic & health endpoint tests; run `ruff`, `mypy`, `pytest`, and `pip-audit`.
4. **Frontend Foundation (`/frontend`):**
   - Scaffold React 18 + Vite + strict TypeScript + Tailwind CSS v4 + React Router + TanStack Query + React Hook Form + Zod + Framer Motion + `@supabase/supabase-js` + `vite-plugin-pwa`.
   - Implement Direction A design tokens (`System / Light / Dark`), Supabase auth/session client, `/api/v1/health` query client, integer-paise INR & IST formatters, and reusable component primitives (`Button`, `Card`, `Input`, `Sheet`, `Toast`, `Avatar`, `Skeleton`).
   - Build a clean Foundation & Health Check page demonstrating all primitives, live theme switching, Zod-validated form example, and backend/Supabase status; verify with `eslint`, `prettier --check`, `tsc --noEmit`, `vitest`, `vite build`, and Playwright + `@axe-core/playwright` across responsive viewports (`320`, `390`, `768`, `1024`, `1440`, and `844x390` landscape).
5. **CI/CD & Documentation (`/.github/workflows/ci.yml`, `README.md`):**
   - Configure GitHub Actions running all frontend, backend, Playwright/axe, dependency audit (`npm audit`, `pip-audit`), and `gitleaks` checks on pushes and PRs.
   - Update `README.md` so a fresh clone starts and passes all checks cleanly.
6. **Commit & Report:**
   - Make small commits after each working step, run every gate, report outputs + Supabase setup handoff, and stop for review.
