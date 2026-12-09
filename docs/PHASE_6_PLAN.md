# Phase 6 Plan — Second-Wave Features (Recurring, Exports, Charts, Mess Mode, Realtime, Reminders & PWA Offline)

Delivered incrementally, one verified feature at a time, building strictly on the integer-paise v1 ledger from [`MASTER_PROMPT.md`](MASTER_PROMPT.md) Sections 2, 4, 5, 7, 8, 9, 10, 11, and 12:

1. **PostgreSQL + Alembic Schema Extension (`0008` / `0002`)**
   - Add `recurring_rules`, `mess_cycles`, `mess_attendance`, and `payment_reminders` with positive-paise CHECK constraints, soft-delete indexes, and strict Row Level Security policies.
   - Enable `supabase_realtime` publication on `expenses`, `settlements`, `comments`, `notifications`, `mess_attendance`, and `recurring_rules`.
   - Keep SQLAlchemy models and Alembic migrations (`0002`) in sync for both Postgres and local SQLite CI tests.

2. **Recurring Expenses (`/api/v1/recurring*`)**
   - Support group and 1:1 recurring rules (`daily`, `weekly`, `monthly`, `yearly` in IST `Asia/Kolkata`, clamping month-end dates cleanly) storing normalized multi-payer and split templates.
   - Provide manual `"Run now"` execution (`POST /api/v1/recurring/{id}/run`) and authenticated/secret-guarded `POST /api/v1/recurring/process-due` materialization inside a single database transaction with duplicate-run prevention.

3. **CSV & PDF Ledger Exports (`/api/v1/groups/{id}/export.{csv,pdf}`, `/api/v1/me/export.csv`)**
   - Stream RFC-4180 CSV ledger exports and generate real multi-section PDF reports (`fpdf2`) containing group summary, member balances, settle-up plan, expenses, and settlements.

4. **Mess Mode — Monthly Bill Split by Days Present (`/api/v1/groups/{id}/mess*`)**
   - Allow `mess` groups to track each member's `days_present` (`0..days_in_month`) per calendar month (`YYYY-MM`) and distribute monthly mess bills using exact integer-paise Largest Remainder weights (`split_type='shares'`, `shares=days_present`), backed by property-based Hypothesis tests.

5. **Payment Reminder Emails & In-App Reminders (`/api/v1/reminders`)**
   - Verify owed balance server-side, enforce a 24-hour cooldown per pair + scope, create in-app `Notification` + `ActivityLog` entries, send optional HTML reminder emails via configured SMTP or Resend (falling back cleanly to in-app + `mailto:` when email env vars are unset), and expose one-tap **Remind** controls in Group Balances & Friends.

6. **Interactive Analytics Charts (`Recharts`, lazy-loaded)**
   - Add accessible, responsive Category Spend & Member Net Balance charts using Direction A tokens on the Group `Totals` tab with semantic summary fallbacks and zero horizontal overflow down to `320px`.

7. **Supabase Realtime Sync + Installable PWA Offline Read Cache**
   - Subscribe via `supabase.channel` `postgres_changes` to invalidate active TanStack Query caches automatically with graceful offline fallback.
   - Upgrade Workbox (`vite-plugin-pwa`) navigation/asset caching + per-user IndexedDB TanStack Query cache (`idb-keyval` cleared cleanly on sign-out), add global offline banner, and surface native A2HS install controls.
