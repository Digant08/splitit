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
