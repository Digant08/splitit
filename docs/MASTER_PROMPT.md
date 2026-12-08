# SplitIt: Master Build Prompt for Antigravity

Paste everything below into Antigravity, or save it in the repo as `docs/MASTER_PROMPT.md` and tell the agent to follow it. The agent works phase by phase and stops for your review after each one.

## 0. Role and operating rules

You are a senior full-stack engineer building SplitIt, a Splitwise-style web app, from scratch in this one repository. Follow these rules for the whole project.

- Work in phases (section 12). Finish one phase completely, run every quality gate, write a short report, then STOP and wait for my reply before starting the next phase.
- Before each phase, write a short plan. After each phase, report: what was built, how to run it, test results (paste the real command output), known issues, and what comes next.
- Never say something works unless you ran it. Run lint, type-check, unit tests, build and the E2E tests that exist so far, and fix every failure at its root cause. Do not skip, comment out or weaken tests to get a green result.
- No placeholder code, no TODO left behind, no fake data in production paths, no console errors or warnings in the browser.
- Use current official documentation (Supabase, Vite, React, Tailwind, FastAPI, Playwright) instead of memory for any API you are not sure about. Pin exact dependency versions.
- If something is unclear, pick the safest sensible default, record it in `ASSUMPTIONS.md`, and continue. Ask me only when a decision is irreversible or costs money.
- Use only this repository and one dedicated Supabase project. Never touch my other repositories or accounts. Never print, log or commit secrets. Keep `.env` out of git and provide `.env.example`.
- Make small commits with clear messages after each working step.
- Keep the code readable and commented where the logic is not obvious, because I must be able to read and explain it. Maintain a short `docs/ARCHITECTURE.md`.

## 1. Product

SplitIt is a mobile-first, installable web app to split shared expenses among friends, hostel rooms, mess groups, trips and clubs. Rupees only (₹) in version 1, shown in Indian digit grouping (`₹1,23,456.50`). It is for my own use but must be built to production quality.

## 2. Locked tech stack

- Frontend: React 18, Vite, TypeScript (strict), Tailwind CSS, React Router, TanStack Query, React Hook Form with Zod, Framer Motion for animation, Recharts for charts (second wave), `vite-plugin-pwa`.
- Backend: Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2 (async) with Alembic migrations, `pytest`, `hypothesis`, `ruff`, `mypy`.
- Database, auth, storage, realtime: Supabase (PostgreSQL). The frontend uses Supabase JS only for sign-in and session; all app data goes through the FastAPI API. Row Level Security stays on for every table as a second safety net.
- Tests: Vitest with Testing Library, pytest, Playwright.
- CI/CD: GitHub Actions. Hosting: Vercel (frontend), Render (backend), Supabase.
- Repo layout: `/frontend`, `/backend`, `/supabase` (migrations, seed), `/docs`, `/design`, `/.github/workflows`.

## 3. Phase 0: design and motion first (before any backend)

Goal: an attractive, memorable design with small, tasteful animation, approved by me before the real build starts.

### Phase 0A: three design directions

Build comparison pages in `/design` for the Dashboard, Group detail and Settle-up screens, in three different directions, each shown at 390px and 1280px wide:

- A: Midnight and mint. My current direction (below).
- B: Warm paper light theme with deep ink text and a coral accent.
- C: Your own bold proposal that fits Indian student life (confident colour, strong type), not a copy of Splitwise.

Take screenshots, show them to me, recommend one, and STOP.

My current direction (A): background `#0B1020`, surface `#131A2E`, raised surface `#1B2440`, border `#232D4D`, text `#EEF1FA`, muted text `#9AA6C7`, accent mint `#4ADE80` (text on it `#06220F`), owe and danger coral `#FF8A8A`, amber `#FFB86B`, sky `#7DD3FC`, violet `#C4B5FD`. Fonts: Space Grotesk for headings and numbers, Inter for body. Corner radius 14 to 24px. Also provide a light theme, with a System, Light, Dark switch.

### Phase 0B: clickable animated prototype with dummy data

Use the direction I choose. No backend yet. Include all screens: Welcome, Sign up with OTP, Log in, Forgot password, Dashboard, Groups list, Group detail (Expenses, Balances, Totals tabs), Add expense (all four split types and multiple payers), Expense detail with comments, Settle up, Friends, Activity, Profile and settings, plus empty, loading and error states for each.

Animation must be small, purposeful and smooth at 60fps. Use only transform and opacity, 150 to 300 ms, ease-out:

- Page transitions: a short fade and slide.
- Balance numbers count up when they load.
- Lists appear with a light stagger; skeleton shimmer while loading.
- Buttons: press scale; the floating Add button pops in gently.
- Add expense and filters open as a bottom sheet on mobile and a modal on desktop.
- Settle-up success: an animated check mark with a soft confetti burst, once.
- Toasts slide in; swipe to delete with undo on mobile.
- Respect `prefers-reduced-motion` by turning every animation into an instant change.

STOP after Phase 0B with screenshots at 320, 390, 768, 1024 and 1440 px, and wait for my approval.

## 4. Functional requirements (version 1)

### Auth

- Sign up with email and password. An OTP is emailed and the account exists only after the code is verified (expiry 10 minutes, at most 5 attempts, 60 second resend cooldown).
- Continue with Google. Log in, log out, forgot and reset password, change password. Verified emails only.
- Profile: name, photo from Google or upload. Delete my account and data.

### Groups and friends

- Create, rename and archive a group. Group types: room, trip, mess, club, other.
- Invite by link or code, with expiry and revoke. Roles: admin and member.
- A member can leave a group only when their balance is zero.
- One-to-one friend balances outside groups.

### Expenses

- Description, amount, date, category, notes, optional receipt photo, one or more payers.
- Split equally, by exact amounts, by percentage, or by shares.
- Edit, delete with undo, restore, search, filter and pagination.

### Balances and settling

- Balances per group and overall. Simplify debts toggle per group.
- Settle-up plan, record a payment (cash or UPI), and a UPI deep link (`upi://pay`) as a convenience.
- Settlements are separate records, never edits of expenses.

### Social

- Comments on expenses, an activity feed showing who did what and when, and in-app notifications.

### Second wave (only after version 1 is stable)

Recurring expenses, CSV and PDF export, charts, mess mode (split a monthly bill by days present), real-time updates, reminder emails, and an installable PWA with an offline read cache.

## 5. Data model and money rules

- Store every amount as integer paise (`bigint`). Never use floats for money anywhere, including the frontend. Format only at display time.
- Tables: `profiles`, `groups`, `group_members` (`role`), `invites`, `friendships`, `expenses`, `expense_payers`, `expense_splits`, `settlements`, `comments`, `activity_log`, `notifications`.
- Constraints: amounts greater than 0; the sum of payers equals the expense total; the sum of splits equals the expense total; a user is a member of the group they act in; foreign keys everywhere; `created_at`, `updated_at` and `deleted_at` (soft delete) columns; indexes on foreign keys and on `(group_id, date)`.
- Balances are always calculated from expenses and settlements (a SQL function or view), never stored as running totals.
- Times are stored in UTC and shown in IST (`Asia/Kolkata`).
- Equal and percentage splits use the largest remainder method, so leftover paise are shared fairly and totals are exact.
- Any write that touches several tables runs in one transaction. Creating an expense accepts an idempotency key so a double tap cannot create two.
- Use migrations only, no manual schema edits. Provide a seed script with demo data.

## 6. Algorithms (with tests)

- Net balance per member = amount paid minus amount owed, adjusted by settlements.
- Simplify debts: repeatedly match the largest creditor with the largest debtor (heaps), giving at most `n` minus 1 payments. With Simplify off, show pairwise debts.
- Tests: unit tests plus property-based tests (`hypothesis`) proving that balances always sum to exactly zero, that no split loses or creates a paisa, and that applying the simplified payments brings every balance to zero.

## 7. API

- REST under `/api/v1`, JSON, OpenAPI docs enabled. Verify the Supabase JWT on every request and load the user.
- Every endpoint checks group membership and role on the server. Never trust ids sent by the client.
- Endpoints for: `me`, `groups`, `members`, `invites`, `expenses` (list, create, update, delete, restore), `balances`, `settle-up plan`, `settlements`, `comments`, `activity`, `notifications`, `friends`.
- Pydantic validation on all input; a consistent error format with `code`, `message` and `details`; cursor pagination; rate limiting on login, OTP and write endpoints; CORS restricted to my frontend domain.

## 8. Security

- RLS on every table. The backend uses least-privilege database access. The Supabase `service_role` key lives only on the backend as an environment variable and never reaches the browser.
- Passwords are handled only by Supabase Auth. OTP attempts and resends are rate limited.
- Escape all output (no `dangerouslySetInnerHTML`), use parameterised queries only, set secure headers (CSP, HSTS), serve HTTPS only, and limit uploads by type and size (images up to 5 MB, validated by extension and content type).
- Dependency audits in CI (`npm audit`, `pip-audit`) and secret scanning with `gitleaks`.
- Privacy: Privacy Policy and Terms pages, data export, and account deletion.

## 9. Responsive on every device (mandatory)

- Mobile-first. Everything works from 320px wide to ultra-wide screens, in portrait and landscape, in a dragged-small desktop window, on tablets, at 200% browser zoom, and with large system font sizes.
- Works in mobile browsers in Desktop site mode (the page is treated as about 980px wide): the desktop layout must hold together at narrow widths too.
- Correct viewport meta tag, safe-area insets for notches, `dvh` units instead of `vh`, nothing hidden by the on-screen keyboard or browser bars, and no horizontal scrolling anywhere (wide tables scroll inside their own box).
- Tables become cards on small screens. Touch targets are at least 44px. Navigation is a bottom bar on phones and a sidebar on desktop.
- Use fluid type and spacing (`clamp`) and container queries where useful.
- Verify with Playwright at 320, 360, 390, 412, 768, 820, 1024, 1280, 1440 and 1920 wide, and landscape 844x390, in Chromium, Firefox and WebKit. Save screenshots in `/design/screenshots`.

## 10. Accessibility, performance, PWA

- WCAG 2.2 AA: semantic HTML, labels, visible focus, full keyboard use, contrast of at least 4.5:1, aria only where needed, reduced motion respected.
- Lighthouse on mobile: performance at least 90, accessibility at least 95, best practices at least 95.
- Code splitting, image optimisation, caching with TanStack Query, optimistic updates with rollback.
- PWA: manifest, icons, service worker, add to home screen. Meta tags and Open Graph tags for the public pages.
- Loading skeletons, empty states, error boundaries and offline messages everywhere.

## 11. Testing and quality gates (every phase)

Run and pass: `eslint`, `prettier check`, `tsc --noEmit`, `vitest`, `ruff`, `mypy`, `pytest`, `vite build`, Playwright E2E for every flow built so far, and axe accessibility checks. GitHub Actions runs all of these on every push and pull request. No phase is done until every gate is green and the app starts cleanly from a fresh clone by following the README.

## 12. Phases (stop and report after each)

- **Phase 0A and 0B:** three design directions, then the clickable animated prototype (section 3).
- **Phase 1, foundation:** repo, tooling, CI, Supabase project setup, migrations, RLS, seed, health checks, and the design tokens as real components (`Button`, `Card`, `Input`, `Sheet`, `Toast`, `Avatar`, `Skeleton`).
- **Phase 2, auth:** email and password with OTP, Google, reset, session handling, profile, protected routes, backend JWT verification.
- **Phase 3, groups:** create, invite, join, roles, members, leave and archive, friends.
- **Phase 4, expenses:** all split types, multiple payers, edit, delete and undo, comments, activity feed, search and filters.
- **Phase 5, balances and settling:** balances, Simplify debts, settle-up, UPI link, settlement records, notifications, and the full test suite for the money logic.
- **Phase 6, second wave:** one feature at a time: recurring expenses, exports, charts, mess mode, realtime, reminders, PWA offline.
- **Phase 7, hardening and release:** security review, Lighthouse and accessibility fixes, load check, backup notes, `README` and `ARCHITECTURE.md`, deploy to Vercel, Render and Supabase, a production smoke test, and a 2 minute demo script.

## 13. Definition of done and reporting

Each phase report contains: a summary, how to run it, real test output, screenshots for any UI work, the assumptions made, and the plan for the next phase. If a gate fails, fix it before reporting. When all phases are done, give me a final checklist against sections 4 to 11.

Start now with Phase 0A.
