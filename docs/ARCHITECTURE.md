# SplitIt Architecture

## Repository Layout

- `/design` — Phase 0 design directions comparison (Phase 0A, preserved at `/compare`) and clickable animated prototype (Phase 0B, Direction A Midnight & Mint at `/`), plus verification screenshots in `/design/screenshots`.
- `/frontend` *(Phase 1+)* — Production React 18 + Vite + TypeScript + Tailwind CSS PWA client. Uses Supabase JS solely for authentication and session state; all domain reads/writes communicate with the FastAPI REST API (`/api/v1`).
- `/backend` *(Phase 1+)* — Python 3.12 + FastAPI + Pydantic v2 + SQLAlchemy 2 (async) + Alembic REST API server handling JWT verification, server-side authorization, integer-paise money arithmetic, debt simplification, and transactional persistence.
- `/supabase` *(Phase 1+)* — Versioned PostgreSQL migrations, RLS policies, balance calculation SQL views/functions, and seed data.
- `/docs` — Build specification ([`MASTER_PROMPT.md`](file:///home/digant/splitit/docs/MASTER_PROMPT.md)), phase plans, and architectural documentation.
- `/.github/workflows` *(Phase 1+)* — CI workflows for lint, type-check, unit/property tests, security/secret scans, build, and Playwright/axe E2E checks.

## Money & Time Invariants

- All monetary amounts are represented strictly as integer paise (`100 paise = ₹1`) and formatted for display using Indian digit grouping (`en-IN`, e.g., `₹1,23,456.50`).
- All timestamps are stored in UTC and displayed in IST (`Asia/Kolkata`).
