# SplitIt Assumptions Log

This file records sensible defaults picked whenever `docs/MASTER_PROMPT.md` leaves a detail open.

## Phase 0A — Three Design Directions

1. **Design workspace isolation (`/design`):** Phase 0A (and Phase 0B) live in `/design` as a standalone Vite + React 18 + TypeScript (strict) + Tailwind CSS v4 package so `/frontend` remains clean for Phase 1's production architecture and component library extraction.
2. **Quality gates scope in Phase 0A:** Since `/backend` and `/supabase` are introduced in Phase 1 ("before any backend"), Phase 0A runs all applicable frontend/design quality gates (`eslint`, `prettier --check`, `tsc --noEmit`, `vitest`, `vite build`, Playwright layout/flow tests, and `@axe-core/playwright` WCAG 2.2 AA accessibility checks). Backend gates (`ruff`, `mypy`, `pytest`) activate in Phase 1.
3. **Self-hosted typography (`@fontsource`):** Fonts (`Space Grotesk`, `Inter`, `Fraunces`, `Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) are bundled locally via `@fontsource` packages instead of relying solely on remote Google Fonts so screenshots and offline/CI runs render deterministically.
4. **Integer paise from day one:** Even in static dummy data for Phase 0A, all monetary amounts are stored as integer paise (`number` / `bigint`-safe integers) and formatted solely at display time with `Intl.NumberFormat('en-IN')` to enforce `₹1,23,456.50` formatting rules early.
5. **Theme switching across all directions:** Direction A specifies a System / Light / Dark switch; the comparison app includes the System / Light / Dark switcher across all three directions (defaulting A to Dark, and B and C to Light) so every direction can be evaluated consistently while preserving each direction's signature default polarity.
6. **Playwright browser coverage in Phase 0A:** Phase 0A verifies and captures all 390px and 1280px comparison screenshots in Chromium (`@playwright/test`) plus axe-core accessibility audits; multi-browser (Chromium, Firefox, WebKit) responsive matrix verification (Section 9) runs once interactive flows and `/frontend` layouts are built.
7. **Package versions:** Exact dependency versions are pinned (no `^` or `~` ranges) in `/design/package.json`.

## Phase 0B — Clickable Animated Prototype

8. **Chosen Direction & Theme Engine:** Direction A (**Midnight & Mint**) is selected as the active visual system. The `System / Light / Dark` theme switch defaults to `system` (matching real app behavior via `prefers-color-scheme`), persists choices in `localStorage` (`splitit_theme_preference`), and updates `data-theme`, `color-scheme`, and `<meta name="theme-color">`.
9. **Routing & Phase 0A Preservation:** `/` launches the Phase 0B prototype (`Welcome` -> auth or 1-click demo entry to `/dashboard`), while the Phase 0A 3-direction comparison remains accessible at `/compare`.
10. **Prototype State & Simulated Auth:** Auth flows (`Sign up with OTP`, `Log in`, `Forgot password`) and mutations (`Add Expense`, `Settle Up`, `Comments`, `Delete/Undo`) run against an in-memory TypeScript store with simulated dummy OTP (`482910`) and realistic 10-minute / 5-attempt / 60s cooldown guards; real Supabase auth and FastAPI persistence begin in Phases 1–2.
11. **Screen State Preview:** Every screen supports switching between `Live`, `Loading`, `Empty`, and `Error` views via an accessible state toggle in the prototype toolbar so all required edge states can be inspected and tested without modifying code.

## Phase 1 — Foundation

12. **Host Python version vs CI Python version:** The local host runs `Python 3.14.4` while CI targets `Python 3.12` (per Section 2). Backend dependencies and code use clean Python 3.12+ syntax compatible with both 3.12 and 3.14 (`requires-python = ">=3.12"`).
13. **Local database test driver:** Automated backend tests and local Alembic smoke checks run against `sqlite+aiosqlite` (with SQLite foreign-key enforcement enabled) when no local PostgreSQL/Docker daemon or live Supabase `DATABASE_URL` is configured, while `/supabase/migrations/` and `/backend/alembic/` target PostgreSQL/Supabase cleanly for production and live verification.
14. **Supabase cloud project & local `.env`:** Dedicated Supabase project `splitit` (`srziqwcsjyushejcqrkj`, region `ap-south-1` Mumbai, Free tier) is provisioned with migrations `202612080001_initial_schema.sql`, `202612080002_rls_policies.sql`, `202612080003_fix_verify_expense_trigger.sql`, and `seed.sql` applied. Root `.env` supplies `VITE_API_BASE_URL=/api/v1` (via Vite proxy), `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `SUPABASE_URL`; local FastAPI continues using `sqlite+aiosqlite` until direct Postgres `DATABASE_URL` password + `SUPABASE_SERVICE_ROLE_KEY` are added.
15. **Frontend auth boundary:** `/frontend` initializes `@supabase/supabase-js` strictly for future auth/session state (via Vite `envDir: '..'`) and routes all application/health requests to FastAPI (`/api/v1`).
16. **Multi-browser Playwright matrix:** [`playwright.config.ts`](frontend/playwright.config.ts) and [`.github/workflows/ci.yml`](.github/workflows/ci.yml) target Chromium, Firefox, and WebKit across all 11 Section 9 viewports (`320, 360, 390, 412, 768, 820, 1024, 1280, 1440, 1920`, `844×390`). Locally without `sudo`, Chromium and Firefox execute cleanly while WebKit requires host packages (`sudo apt-get install libevent-2.1-7t64 libavif16 libmanette-0.2-0` or `sudo npx playwright install-deps`); CI runs all three with `--with-deps`.
