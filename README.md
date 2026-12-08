# SplitIt

Mobile-first, installable expense-splitting web app in Indian Rupees (`₹`).

> **Current Status:** Phase 0B — Clickable Animated Prototype in **Direction A (Midnight & Mint)** with **System / Light / Dark** modes in [`/design`](design).

## Repository Layout

- `/design` — Phase 0B interactive animated prototype (`/`), Phase 0A 3-direction comparison archive (`/compare`), and captured verification screenshots in `design/screenshots/`.
- `/docs` — Build specification ([`MASTER_PROMPT.md`](docs/MASTER_PROMPT.md)), phase plans, and [`ARCHITECTURE.md`](docs/ARCHITECTURE.md).
- `ASSUMPTIONS.md` — Recorded project assumptions.

## Running the Prototype App

Prerequisites: Node.js `>=22.22.1`, npm `>=9.2.0`.

```bash
cd design
npm ci
npx playwright install chromium
npm run dev
```

Open `http://localhost:5173` in your browser to explore:
- **Public Auth:** Welcome, Sign up with OTP (demo code `482910`), Log in, Forgot password
- **Core App:** Dashboard, Groups list, Group detail (`Expenses`, `Balances`, `Totals`), Add Expense (bottom sheet on mobile / modal on desktop, 4 split modes & multiple payers), Expense detail with comments, Settle up (UPI deep link + Cash + celebration), Friends, Activity, Profile & Settings
- **Themes & States:** Persistent **System / Light / Dark** switcher and **Live / Loading / Empty / Error** state previewer
- **Phase 0A Archive:** `/compare`

## Running All Quality Gates

```bash
cd design
npm run verify
```

Runs `eslint`, `prettier --check`, `tsc --noEmit`, `vitest run`, `vite build`, and `playwright test` (with `@axe-core/playwright` WCAG 2.2 AA accessibility audits and screenshots at `320`, `390`, `768`, `1024`, and `1440` px).
