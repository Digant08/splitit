# Phase 0A Plan — Three Design Directions

**Goal:** Build and compare three distinct visual directions for SplitIt inside `/design`, covering **Dashboard**, **Group Detail**, and **Settle Up** at **390px** (mobile) and **1280px** (desktop), capture screenshots, evaluate each against accessibility/usability/brand criteria, recommend one, and stop for user approval.

## Steps

1. **Repo & Planning Baseline:** Initialize Git, `.gitignore`, `.env.example`, `ASSUMPTIONS.md`, `docs/ARCHITECTURE.md`, and this plan.
2. **Design App Scaffolding (`/design`):** Set up React 18 + Vite + TypeScript (strict) + Tailwind CSS v4 + `@fontsource` fonts + Lucide icons, ESLint, Prettier, Vitest + Testing Library, and Playwright + `@axe-core/playwright`, with pinned exact versions.
3. **Domain Formatters & Realistic Dummy Data:** Implement integer-paise INR formatting (`₹1,23,456.50`), IST date formatting, and shared realistic student-group dummy data (`Hostel Room 304`, `Goa Sem-Break '26`, `Mess & Chai Club`, `Robotics Fest`) across Dashboard, Group Detail (Expenses/Balances/Totals tabs, multi-payer, all 4 split badges), and Settle Up (simplified debt plan, UPI deep link preview, cash/UPI toggle, separate settlement records).
4. **Three Distinct Directions & Responsive Shells:**
   - **Direction A — Midnight & Mint:** Exact user-specified dark palette (`#0B1020`, `#131A2E`, `#1B2440`, `#232D4D`, `#EEF1FA`, `#9AA6C7`, `#4ADE80`/`#06220F`, `#FF8A8A`, `#FFB86B`, `#7DD3FC`, `#C4B5FD`), `Space Grotesk` + `Inter`, `14–24px` radii, plus an accessible Light theme and working `System / Light / Dark` switch.
   - **Direction B — Warm Paper & Coral:** Editorial warm-paper light theme (`#FAF7F2` paper, `#FFFFFF` surface, `#1C1917` deep ink, `#C23625` coral accent), `Fraunces` + `Inter`, calm ledger lines, plus a warm espresso dark mode.
   - **Direction C — Campus Khata (Jamun & Saffron):** Bold Indian student-life proposal combining deep Jamun ink (`#14112B`), crisp chalk cards (`#FFFDF7`), Haldi-Saffron (`#FF9F1C`) highlights, UPI Emerald (`#0D7A52`), architectural ticket borders, and `Bricolage Grotesque` + `Plus Jakarta Sans`.
5. **Interactive Comparison Shell & Standalone Preview Mode:** Provide a clean browser comparison bar (switch direction, screen, theme, and optional 3-up desktop comparison) plus `?standalone=1` mode for clean full-bleed viewport screenshots.
6. **Quality Gates & Screenshots:** Run `eslint`, `prettier --check`, `tsc --noEmit`, `vitest`, `vite build`, and Playwright tests verifying zero console/page errors, zero horizontal overflow, WCAG 2.2 AA (`@axe-core/playwright`) zero violations, and capture screenshots at `390x844` and `1280x800` in `/design/screenshots`.
7. **Visual Review & Recommendation:** Inspect captured screenshots, write Phase 0A report with a concrete recommendation, and stop for user review.
