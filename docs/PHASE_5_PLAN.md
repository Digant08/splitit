# Phase 5 Plan — Balances, Simplify Debts, Settle-Up Plan, Settlements & Notifications

## Objectives

Deliver per-group & overall balance breakdowns, heap-based **Simplify debts** vs pairwise debt plans, `cash` & `upi` settlement recording with one-tap `upi://pay` deep links, idempotent settlement writes, in-app notifications inbox, and an expanded money-invariant property test suite aligned with [`MASTER_PROMPT.md`](MASTER_PROMPT.md) Sections 3, 4, 5, 6, 7, 9, 10, 11, and 12:

1. **PostgreSQL Partial Indexes Migration (`/supabase/migrations/202612090007_phase5_settlements_notifications_indexes.sql`)**
   - Partial active indexes for group & direct `1:1` settlements ordered by `(settled_at DESC, id DESC)`.
   - Partial indexes on `notifications` for cursor pagination `(user_id, created_at DESC, id DESC)` and unread badge counts (`WHERE read_at IS NULL AND deleted_at IS NULL`).

2. **Money Engine, Balances, Settle-Up Plan, Settlements & Notifications Backend (`/backend`)**
   - **`app/core/money.py`**: Extend with deterministic pairwise debt cancellation (`compute_pairwise_debts`) matching exact per-expense payer/split obligations + settlements while resolving zero-balance departed intermediaries strictly onto active members.
   - **`app/domain/balances.py` & `app/api/v1/balances.py`**:
     - `GET /api/v1/balances` — overall user net summary (`total_net_paise`, `you_are_owed_paise`, `you_owe_paise`), per-group summaries, and direct `1:1` friend balances computed dynamically from active records.
     - `GET /api/v1/groups/{group_id}/settle-up-plan` — returns group member balances, totals, `simplify_debts` setting, and suggested payments (`suggested_payments` honoring live `simplify_debts` or `?simplify=` preview override) hydrated with participant profiles, `upi_id`, and backend/frontend `upi://pay` metadata.
   - **`app/api/v1/settlements.py`**:
     - `GET /api/v1/settlements` — cursor-paginated `(settled_at, id)` settlement history filterable by `group_id` or `friend_id`.
     - `POST /api/v1/settlements` — record a `upi` or `cash` payment (`group_id` or `1:1` friend scope) atomically with `Idempotency-Key` support, group/1:1 authorization, `ActivityLog` entry (`settlement_recorded`), and recipient `Notification`.
     - `DELETE /api/v1/settlements/{settlement_id}` & `POST /api/v1/settlements/{settlement_id}/restore` — soft-delete with Undo restore support for accidental settlement entries.
   - **`app/api/v1/notifications.py`**:
     - `GET /api/v1/notifications` — cursor-paginated user notifications + `unread_count`.
     - `POST /api/v1/notifications/{notification_id}/read` & `POST /api/v1/notifications/read-all` — mark single or all notifications read cleanly.
   - **`app/api/v1/activity.py`**: Add readable formatting for `settlement_recorded`, `settlement_deleted`, and `settlement_restored` events.

3. **Frontend Balances, Settle-Up Flow, Celebratory Feedback & Notifications UI (`/frontend`)**
   - **Adaptive `SettleUpSheet.tsx`**: Prefilled payer/recipient, editable `₹` integer-paise amount, `UPI` vs `Cash` method switcher, one-tap `Pay via UPI app` (`upi://pay`) link + UPI ID copy button, `Idempotency-Key` protection, and single animated checkmark + subtle confetti celebration on success (respecting `prefers-reduced-motion`).
   - **`GroupDetailPage.tsx` (`Balances` & `Totals` tabs)**:
     - **`Balances` tab:** Live **Simplify debts** toggle (updates group preference for admins or previews live), suggested payment cards with one-tap `Settle up`, member balance list, and Settlement History with `Undo` delete toast.
     - **`Totals` tab:** Group spend summary, category breakdown progress bars in `₹`, and top payers overview.
   - **`FriendsPage.tsx` & `DashboardPage.tsx`**: One-tap `Settle up` CTA on unsettled `1:1` friends and Dashboard quick balance/settle card.
   - **`NotificationsPage.tsx` (`/notifications`) & `AppShell.tsx`**: Live unread badge counter on the Notifications bell link and accessible inbox with `Mark read` / `Mark all read`.

4. **Quality Gates**
   - Expanded Hypothesis + pytest suite in `test_money_properties.py` and `test_balances_and_settlements.py`, `ruff`, `mypy`, `pip-audit`, Vitest (`format`, `expenseMoney`, `settleLogic`), `eslint`, `prettier`, `tsc`, `vite build`, `npm audit`, and full 3-browser Chromium + Firefox + WebKit Playwright + Axe WCAG 2.2 AA verification.
