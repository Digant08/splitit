# Phase 0B Plan — Clickable Animated Prototype (Direction A: Midnight & Mint)

**Goal:** Build the complete interactive, animated SplitIt prototype inside `/design` using Direction A (**Midnight & Mint**) with full `System / Light / Dark` theme persistence, realistic student-life dummy data, all V1 screens and states (live, empty, loading, error), and 60fps `transform`/`opacity` animations respecting `prefers-reduced-motion`.

## Steps

1. **Dependencies & Theme Architecture:**
   - Install pinned `framer-motion` (`15.0.2`) and `react-router-dom` (`7.18.7`).
   - Build a persistent `ThemeProvider` supporting `system`, `light`, and `dark`, syncing `data-theme`, `color-scheme`, `<meta name="theme-color">`, `localStorage`, and live `prefers-color-scheme` listeners.
   - Keep Phase 0A comparison accessible at `/compare`.
2. **Domain Store & Money Arithmetic (Integer Paise):**
   - Implement largest-remainder split calculation for `Equal`, `Exact`, `Percent`, and `Shares`, plus multi-payer validation and simplified debt calculation (heaps/greedy matching) in TypeScript.
   - Provide an interactive in-memory prototype store supporting creating groups, adding expenses, editing/deleting expenses with Undo toast, restoring, commenting, recording cash/UPI settlements, toggling Simplify Debts, and switching screen states (`live`, `loading`, `empty`, `error`).
3. **Motion Primitives (`transform` & `opacity` only, 150–300ms ease-out):**
   - Wrap app in `<MotionConfig reducedMotion="user">` plus explicit `useReducedMotion()` instant fallbacks.
   - Implement [`PageTransition`](file:///home/digant/splitit/design/src/components/motion/MotionPrimitives.tsx), [`CountUpINR`](file:///home/digant/splitit/design/src/components/motion/MotionPrimitives.tsx), staggered lists, GPU-only `transform` [`Skeleton`](file:///home/digant/splitit/design/src/components/motion/MotionPrimitives.tsx) shimmer, press-scale buttons, gentle pop-in FAB, responsive [`AdaptiveSheetModal`](file:///home/digant/splitit/design/src/components/ui/AdaptiveSheetModal.tsx) (bottom sheet on mobile `<768px`, centered modal on desktop `>=768px`), slide-in Undo toasts, swipe-to-delete on mobile, and one-shot settle-up checkmark + soft confetti burst.
4. **All 13 Screens + States:**
   - Public Auth: `Welcome`, `Sign up with OTP` (10-min expiry, 5-attempt guard, 60s resend cooldown), `Log in`, `Forgot password`.
   - Signed-in App: `Dashboard`, `Groups list` (create/search/filter/archive), `Group detail` (`Expenses`, `Balances`, `Totals`, invite link/code, simplify toggle, leave-group guard), `Add Expense` sheet/modal (4 split types + multi-payer), `Expense detail` with live comments, `Settle up` (UPI deep link + Cash + one-shot celebration), `Friends` (1:1 balances), `Activity` feed, and `Profile & settings` (theme switcher, UPI VPA, export preview, privacy/terms, delete account modal).
   - Dedicated `Empty`, `Loading`, and `Error` states on every screen via an unobtrusive state preview selector.
5. **Verification & Screenshots:**
   - Run `eslint`, `prettier --check`, `tsc --noEmit`, `vitest`, `vite build`, and Playwright tests (Light & Dark modes, interactions, reduced motion, zero console/page errors, zero horizontal overflow, `@axe-core/playwright` WCAG 2.2 AA).
   - Capture screenshots across `320`, `390`, `768`, `1024`, and `1440` px in `/design/screenshots/phase-0b/`, inspect visually, write Phase 0B report, and stop for user approval.
