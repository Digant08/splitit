# Phase 3 Plan — Groups, Invites, Roles, Membership & Friends

## Objectives

Deliver end-to-end group management, expiring/revocable invite codes and links, role-based membership controls, leave/archive lifecycle rules, and 1:1 direct friend balances aligned with [`MASTER_PROMPT.md`](MASTER_PROMPT.md) Sections 4, 5, 7, 8, 9, 10, and 12:

1. **PostgreSQL Indexes & Uniqueness Migration (`/supabase/migrations/202612090005_phase3_groups_friends_indexes.sql`)**
   - Partial unique index on `public.friendships` (`uq_friendships_active_pair` using `(least(requester_id, addressee_id), greatest(requester_id, addressee_id)) WHERE deleted_at IS NULL`) preventing duplicate directional pairs.
   - Partial indexes on hot filtered queries for `group_members`, `invites`, and `friendships`.

2. **Shared Dynamic Balance Engine & Rate-Limited Backend Endpoints (`/backend`)**
   - **`app/domain/balances.py`**: Unified SQLAlchemy async balance calculator matching `public.group_member_balances` semantics identically on both Postgres and SQLite: computes per-member `net_paise` across active expenses/splits/settlements, direct 1:1 non-group balances (`group_id IS NULL`), and overall user net balance.
   - **`app/api/v1/groups.py`**:
     - `GET /api/v1/groups` — batch-loaded active/archived groups list with member counts, preview avatars, caller role, caller `net_paise`, and dashboard totals (zero N+1 queries).
     - `POST /api/v1/groups` — create group (`room | trip | mess | club | other`), assign creator as `admin`, and log activity.
     - `GET /api/v1/groups/{group_id}` — member-only group detail with member roles, per-member balances, and invites.
     - `PATCH /api/v1/groups/{group_id}`, `POST /api/v1/groups/{group_id}/archive`, `POST /api/v1/groups/{group_id}/unarchive` — admin-only rename, type/simplify_debts toggle, archive & restore.
     - `POST /api/v1/groups/{group_id}/leave` — member exit enforcing `net_paise == 0` and last-admin protection.
     - `POST /PATCH/DELETE /api/v1/groups/{group_id}/members*` — admin-only verified-member addition, role promotion/demotion (with last-admin guard), and 0-balance member removal.
     - `POST /api/v1/groups/{group_id}/invites`, `POST /api/v1/groups/{group_id}/invites/{invite_id}/revoke`, `GET /api/v1/invites/{code}`, `POST /api/v1/invites/{code}/join` — expiring (1–720h), revocable invite codes/links with soft-delete membership reactivation.
   - **`app/api/v1/friends.py`**:
     - `GET /api/v1/friends` — friends list, incoming & outgoing requests, shared groups count, and direct 1:1 non-group `net_paise` balances.
     - `POST /api/v1/friends` — email-based friend request (auto-accepts mutual pending requests, blocks duplicate/self pairs).
     - `POST /api/v1/friends/{id}/accept`, `DELETE /api/v1/friends/{id}`, `POST /api/v1/friends/{id}/block` — accept, cancel/decline/remove (enforcing 0 direct balance), and block.

3. **Frontend Routes, Responsive Navigation & Adaptive Sheets (`/frontend`)**
   - Update [`AppShell.tsx`](file:///home/digant/splitit/frontend/src/components/layout/AppShell.tsx) navigation (`Dashboard`, `Groups`, `Friends`, `Profile & Settings`).
   - Implement [`GroupsPage.tsx`](file:///home/digant/splitit/frontend/src/pages/GroupsPage.tsx), [`GroupDetailPage.tsx`](file:///home/digant/splitit/frontend/src/pages/GroupDetailPage.tsx), [`JoinInvitePage.tsx`](file:///home/digant/splitit/frontend/src/pages/JoinInvitePage.tsx), [`FriendsPage.tsx`](file:///home/digant/splitit/frontend/src/pages/FriendsPage.tsx), and upgrade [`DashboardPage.tsx`](file:///home/digant/splitit/frontend/src/pages/DashboardPage.tsx) to display live net balances & quick actions.

4. **Quality Gates**
   - Backend: `ruff check`, `ruff format --check`, `mypy app tests`, `pytest -v` (comprehensive Phase 3 groups, invites, roles, zero-balance leave/remove, friends 1:1 balance, and concurrency/security tests), `pip-audit -r requirements.txt`.
   - Frontend: `eslint`, `prettier --check`, `tsc --noEmit`, `vitest run`, `vite build`, `npm audit --omit=dev --audit-level=high`, full Playwright E2E + `@axe-core/playwright` WCAG 2.2 AA across Chromium, Firefox, WebKit, and all Section 9 viewports.
