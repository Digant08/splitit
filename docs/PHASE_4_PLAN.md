# Phase 4 Plan — Expenses, Split Types, Multi-Payers, Receipt Upload, Comments & Activity Feed

## Objectives

Deliver full expense creation, editing, soft-delete with undo/restore, multi-payer support, all four exact-paise split types (`equal`, `exact`, `percentage`, `shares`), private receipt image uploads (`<= 5 MB`), comments, cursor-paginated activity feed, and search/date/category filtering aligned with [`MASTER_PROMPT.md`](MASTER_PROMPT.md) Sections 4, 5, 7, 8, 9, 10, 11, and 12:

1. **PostgreSQL Storage & Indexes Migration (`/supabase/migrations/202612090006_phase4_receipts_and_expense_indexes.sql`)**
   - Create private `receipts` storage bucket (`public = false`, `5 MB` cap, `image/jpeg | image/png | image/webp`) with owner-folder RLS policies.
   - Add partial keyset cursor indexes on active `expenses` (`(group_id, occurred_at DESC, id DESC)` and direct `(occurred_at DESC, id DESC)`), `comments` (`(expense_id, created_at ASC, id ASC)`), and `activity_log` (`(group_id, created_at DESC, id DESC)`).

2. **Backend Expense Domain, Media Reuse & Endpoints (`/backend`)**
   - **`app/core/media.py` & `app/core/auth.py`**: Extract shared JPEG/PNG/WebP extension, MIME, and magic-byte validation (`validate_and_read_image_upload`) from `me.py`, and generalize `SupabaseAdminGateway` object upload/delete + short-lived signed URLs for private `receipts`.
   - **`app/domain/expenses.py`**: Canonical expense categories (`food`, `groceries`, `travel`, `stay`, `utilities`, `entertainment`, `shopping`, `mess`, `health`, `other`), integer-paise split calculation delegating to `app.core.money` (`equal`, `exact`, `percentage` in basis points, `shares`), multi-payer sum validation, group/1:1 participant checks, and non-conflicting in-place child row reconciliation for edits.
   - **`app/api/v1/expenses.py`**:
     - `GET /api/v1/expenses` — cursor-paginated `(occurred_at, id)` expense list with `group_id`, `friend_id`, `q` search, `category`, IST `date_from` / `date_to`, and `include_deleted` filters.
     - `POST /api/v1/expenses` — transactional multi-payer + split creation with `Idempotency-Key` deduplication, `ActivityLog` creation, and participant `Notification` records.
     - `GET /api/v1/expenses/{expense_id}`, `PATCH /api/v1/expenses/{expense_id}`, `DELETE /api/v1/expenses/{expense_id}`, `POST /api/v1/expenses/{expense_id}/restore` — detail with signed receipt URL, edit, soft-delete, and undo restore.
     - `POST / DELETE /api/v1/expenses/{expense_id}/receipt` — upload/replace/remove private receipt photo (`<= 5 MB`).
     - `GET / POST /api/v1/expenses/{expense_id}/comments`, `DELETE /api/v1/expenses/{expense_id}/comments/{comment_id}` — expense comments + activity log entries.
   - **`app/api/v1/activity.py`**:
     - `GET /api/v1/activity` — cursor-paginated feed across caller's groups and 1:1 direct expenses, filterable by `group_id`.

3. **Frontend Screens, Integer-Paise Split Calculator & Adaptive Sheets (`/frontend`)**
   - **`src/lib/expenseMoney.ts` + tests**: String-based rupee-to-paise & percent-to-basis-points parsers plus largest-remainder preview helpers matching backend integer arithmetic exactly (zero floating-point math).
   - **Adaptive `ExpenseFormSheet.tsx`**: Create & edit expenses (in a group or 1:1 with an accepted friend) across single/multiple payers and Equal / Exact / Percentage / Shares splits with live remainder feedback, optional receipt image attachment, and per-draft UUID `Idempotency-Key`.
   - **Upgraded `AppShell.tsx` & Routes**: 5-tab mobile/desktop navigation adding **`Activity`** (`/activity`) + `/expenses/:expenseId` detail route.
   - **`GroupDetailPage.tsx`, `FriendsPage.tsx`, `DashboardPage.tsx`, `ExpenseDetailPage.tsx`, `ActivityPage.tsx`**: Group `Expenses` tab with search/category/date filters and `Undo` toast on delete, 1:1 friend expense creation, full expense detail & comment thread with receipt preview, and clickable activity feed.

4. **Quality Gates**
   - Backend: `ruff check`, `ruff format --check`, `mypy app tests`, `pytest -v`, `pip-audit -r requirements.txt`.
   - Frontend: `eslint`, `prettier --check`, `tsc --noEmit`, `vitest run`, `vite build`, `npm audit --omit=dev --audit-level=high`, Playwright E2E + `@axe-core/playwright` WCAG 2.2 AA across Chromium, Firefox, WebKit, and responsive viewports (`320`, `390`, `768`, `1024`, `1440`, landscape `844x390`).
