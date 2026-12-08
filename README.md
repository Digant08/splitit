# SplitIt

Mobile-first, installable expense-splitting web app in Indian Rupees (`₹`).

> **Current Status:** Phase 0A (Three Design Directions in `/design`).

## Repository Layout

- `/design` — Phase 0 design comparison app and verification screenshots.
- `/docs` — Build specification ([`MASTER_PROMPT.md`](docs/MASTER_PROMPT.md)), phase plans, and [`ARCHITECTURE.md`](docs/ARCHITECTURE.md).
- `ASSUMPTIONS.md` — Recorded project assumptions.

## Running the Phase 0A Design Comparison App

Prerequisites: Node.js `>=22.22.1`, npm `>=9.2.0`.

```bash
cd design
npm ci
npx playwright install chromium
npm run dev
```

Open `http://localhost:5173` in your browser to compare **Direction A (Midnight & Mint)**, **Direction B (Warm Paper & Coral)**, and **Direction C (Campus Khata)** across **Dashboard**, **Group Detail**, and **Settle Up** in **System / Light / Dark** modes (single view or 3-up desktop comparison).

## Running Quality Gates (Phase 0A)

```bash
cd design
npm run verify
```

This runs `eslint`, `prettier --check`, `tsc --noEmit`, `vitest run`, `vite build`, and `playwright test` (with `@axe-core/playwright` WCAG 2.2 AA accessibility audits and screenshot generation into `design/screenshots/`).
