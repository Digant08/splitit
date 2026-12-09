# SplitIt Engineering Assumptions

Sensible defaults recorded when product requirements leave details open (per [`MASTER_PROMPT.md`](MASTER_PROMPT.md) Section 0):

1. **Auth & Email OTP Verification (`Phase 2`)**
   - Verified-only profile creation is enforced at the database layer (`auth.users.email_confirmed_at IS NOT NULL`) AND at the FastAPI JWT boundary (`auth.py`).
   - OTP limits in UI enforce a 10-minute code window (`600s`), maximum `5` verification attempts before requiring a resend, and `60s` resend cooldown matching Supabase defaults.
   - Because Supabase Auth handles email delivery, the live Supabase project **Confirm signup** email template should include `{{ .Token }}` for 6-digit OTP verification codes alongside confirmation links.

2. **Group Lifecycle, Roles & Invite Rules (`Phase 3`)**
   - **Sole Admin Safeguard:** When a group has other active members remaining, the sole `admin` cannot leave the group or demote themselves to `member` until another member is promoted to `admin`. If an admin is the final active member in a group and has `net_paise == 0`, they may either archive or leave the group cleanly.
   - **Archived Groups:** Archiving a group preserves historical records read-only; renaming, creating invites, joining via invites, or modifying members requires an active (unarchived) group (`PATCH` / `unarchive`).
   - **Soft-Deleted Membership Reactivation:** Because `group_members` defines `unique (group_id, user_id)`, a member who previously left cleanly (0 balance) and later accepts an invite or is re-added reactivates their existing membership record (`deleted_at = NULL`, `role = 'member'`) cleanly rather than failing with a duplicate constraint error.
   - **Invite Defaults:** Generated invite codes default to `168` hours (7 days) expiry (configurable between `1` hour and `720` hours / 30 days) using an uppercase unambiguous alphabet (`SPL-XXXXXX`). Joining an already-active group is idempotent and preserves an existing `admin` role.
   - **Direct 1:1 Friend Balances:** Direct balances shown on Friends track non-group expenses (`expenses.group_id IS NULL`) and direct non-group settlements (`settlements.group_id IS NULL`) between the two users. Removing an accepted friendship requires their direct 1:1 balance to equal `₹0.00`.

3. **Expenses, Splits, Receipts & Activity (`Phase 4`)**
   - **Direct Non-Group Expense Scope:** Expenses with `group_id IS NULL` are strictly 1:1 between the signed-in caller and one `accepted` friend (`participants = {caller, friend}`) so direct friend balances remain unambiguous outside groups. Multi-person shared expenses belong inside a group.
   - **Positive Split Shares on Database Rows:** Because `public.expense_splits` enforces `amount_paise > 0` (plus `percentage_bp > 0` / `shares > 0` when set), only participating members with non-zero shares are written as split rows; excluded members are simply unchecked in the split UI.
   - **Private Receipt Storage:** Expense receipt photos (`<= 5 MB`, JPEG/PNG/WebP) live in the private Supabase `receipts` bucket (`public = false`) and are accessed only through short-lived backend-signed URLs for authorized group/1:1 participants rather than public URLs.
   - **Soft-Delete & Restore Integrity:** Deleting an expense sets `expenses.deleted_at` while keeping prior `expense_payers` and `expense_splits` snapshots intact so immediate Undo (`POST /expenses/{id}/restore`) restores exact prior splits without reviving members previously removed in earlier edits.
   - **Idempotency Scope & Date Filtering:** `POST /api/v1/expenses` accepts both `Idempotency-Key` header and optional payload field (preferring the header); date filters (`date_from`, `date_to`) interpret calendar dates in IST (`Asia/Kolkata`) before converting to UTC timestamps.

4. **Balances, Simplify Debts, Settlements & Notifications (`Phase 5`)**
   - **Pairwise vs. Simplified Debts (`simplify_debts`):** When `simplify_debts` is `true`, the group Settle-Up plan matches largest creditors and debtors using the greedy heap algorithm (`<= n - 1` payments). When `false`, pairwise debts aggregate exact per-expense payer-to-debtor edges minus recorded settlements while canceling mutually opposing edges (`A <-> B`) so debts never cancel across unrelated cycles.
   - **Settlement Scope & Permissions:** Settlements stay strictly separate from expenses (`public.settlements`), support `upi` and `cash` methods, require both parties to belong to the active unarchived group (or have an `accepted` 1:1 friendship when `group_id IS NULL`), and allow soft-delete + Undo restore by either party or a group admin.
   - **Overpayment / Partial Settlement:** Paying less than the suggested debt settles partially; paying more reverses the directional debt cleanly without breaking zero-sum invariants.
   - **Notification Read State:** Unread notification count polls gently via TanStack Query and refreshes on expense, friend, and settlement mutations; marking individual or all notifications read stamps `read_at` in UTC without deleting history.
