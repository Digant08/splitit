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
