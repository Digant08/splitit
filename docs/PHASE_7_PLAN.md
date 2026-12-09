# Phase 7 Plan — Hardening, Performance, Deployment & Release

Objective: Complete Phase 7 of [`docs/MASTER_PROMPT.md`](MASTER_PROMPT.md) (Sections 4–13) to prepare SplitIt for production release across Vercel, Render, and Supabase.

## Deliverables

1. **Security Review & Hardening**
   - Harden [`backend/app/core/rate_limit.py`](../backend/app/core/rate_limit.py) with expired-bucket eviction to prevent unbounded memory growth.
   - Harden [`backend/app/core/security.py`](../backend/app/core/security.py) with `Cross-Origin-Opener-Policy`, `X-Permitted-Cross-Domain-Policies`, production HSTS, and `Cache-Control: no-store` on private API endpoints.
   - Add [`backend/tests/test_security_hardening.py`](../backend/tests/test_security_hardening.py) auditing RLS migration coverage across all 16 tables, security headers, production HSTS, rate-limit eviction, and auth/role guardrails.
   - Verify live Supabase RLS status and schema health via Supabase MCP.

2. **Frontend Route Code-Splitting & Lighthouse Mobile Audit (`>= 90` Perf, `>= 95` A11y & Best Practices)**
   - Lazy-load route pages in [`frontend/src/App.tsx`](../frontend/src/App.tsx) via `React.lazy` + accessible `<Suspense>` shell to shrink the critical startup JS bundle.
   - Run real Google Chrome Lighthouse mobile audits against the production Vite preview build across public/app entry routes and resolve any flagged Performance, Accessibility, Best Practices, or PWA items.
   - Verify Lighthouse & responsive screenshots cleanly.

3. **Load Check & Production Smoke Verification**
   - Add [`backend/scripts/load_check.py`](../backend/scripts/load_check.py) measuring async concurrent throughput, p50/p95/p99 latency, zero 5xx errors, balance computation, and idempotent write performance against FastAPI.
   - Add [`backend/scripts/smoke_test.py`](../backend/scripts/smoke_test.py) running an automated production smoke suite against live FastAPI + built frontend preview + CORS + OpenAPI + security headers.

4. **Deployment Configs, Backup Runbook, Demo Script & Final Documentation**
   - Add [`vercel.json`](../vercel.json) (SPA fallback, asset cache policy, SW no-cache, strict security headers & CSP) and [`render.yaml`](../render.yaml) (FastAPI web service + recurring cron blueprint).
   - Add [`docs/DEPLOYMENT_AND_BACKUP.md`](DEPLOYMENT_AND_BACKUP.md) (Vercel + Render + Supabase deploy guide, `pg_dump`/restore backup notes, secret rotation) and [`docs/DEMO_SCRIPT.md`](DEMO_SCRIPT.md) (2-minute end-to-end walkthrough).
   - Update [`docs/ASSUMPTIONS.md`](ASSUMPTIONS.md), [`docs/ARCHITECTURE.md`](ARCHITECTURE.md), and [`README.md`](../README.md), then pass every local gate + GitHub Actions CI green and emit the complete Section 4–11 checklist.
