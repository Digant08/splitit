# Phase 2 Plan — Authentication, Session Lifecycle & User Profiles

## Objectives

Deliver production end-to-end authentication, JWT security, session handling, profile management, and privacy controls aligned with [`MASTER_PROMPT.md`](MASTER_PROMPT.md) Sections 4, 7, 8, 9, 10, 11, and 12:

1. **Supabase Auth & Schema Sync (`/supabase/migrations/202612080004_auth_profiles_and_storage.sql`)**
   - `private.handle_verified_user()` trigger on `auth.users` (`AFTER INSERT OR UPDATE OF email_confirmed_at`) so `public.profiles` rows exist **only** for email-confirmed users (including Google OAuth accounts).
   - Create `avatars` storage bucket (`public = true`, `file_size_limit = 5242880` bytes / 5 MB, allowed MIME types `image/jpeg`, `image/png`, `image/webp`) with RLS policies.

2. **Backend JWT Verification, Rate Limiting & `/api/v1/me` (`/backend`)**
   - Pin `PyJWT==2.15.1`, `cryptography==51.0.1`, `cffi==2.1.1`, `pycparser==3.12`, `python-multipart==0.0.34`, and `httpx==0.29.0` in `requirements.txt`.
   - **`app/core/auth.py`**: Fetch & cache Supabase JWKS (`/.well-known/jwks.json`, `ES256`/`RS256`), enforce `iss`, `aud="authenticated"`, `role="authenticated"`, `is_anonymous=false`, `exp`, confirmed email check (via `auth.users` on Postgres), and load/sync non-deleted `Profile` via `get_current_user`.
   - **`app/core/rate_limit.py`**: Sliding-window rate limiter protecting write/upload/account endpoints (`429 rate_limited`).
   - **`app/api/v1/me.py`**:
     - `GET /api/v1/me` — authenticated profile details
     - `PATCH /api/v1/me` — validated update of `full_name`, `upi_id`, or `avatar_url`
     - `POST /api/v1/me/avatar` — multipart image upload (`<= 5 MB`, validated extension, content type, and binary header signature) saved to Supabase Storage `avatars` bucket
     - `GET /api/v1/me/export` — personal data JSON export
     - `DELETE /api/v1/me` — deletes or anonymizes user profile/data and removes the Auth user via Supabase Admin API (`SUPABASE_SERVICE_ROLE_KEY`).

3. **Frontend Auth Flows, Shell & Settings (`/frontend`)**
   - **`src/context/AuthContext.tsx`**, **`ProtectedRoute`**, and **`GuestOnlyRoute`** backed by `@supabase/supabase-js` and `/api/v1/me`.
   - **Routes & Pages:**
     - `/welcome` (and `/`) — Welcome hero + feature cards + quick links to `/signup`, `/login`, `/privacy`, `/terms`, and `/foundation`
     - `/signup` — Email + password + full name signup, **Continue with Google**, and 6-digit OTP verification (`10:00` countdown, max `5` attempts, `60s` resend cooldown)
     - `/login` — Email + password login (detecting unverified email and routing to OTP confirm/resend) + **Continue with Google**
     - `/forgot-password` & `/reset-password` — Recovery request + password update session handling
     - `/auth/callback` — OAuth PKCE & email confirmation redirect handler
     - `/dashboard` (protected) — Responsive Direction A `AppShell` (mobile bottom bar, desktop sidebar, `System / Light / Dark` switch, verified profile status)
     - `/settings` (protected) — Display name & UPI ID editor, Google/uploaded avatar management (5 MB image upload), Theme switcher, Change Password, Export Data (JSON), Privacy/Terms modal/links, Log Out, and Delete Account confirmation modal
     - `/privacy` & `/terms` — Public Privacy Policy & Terms of Service pages

4. **Quality Gates**
   - Backend: `ruff check`, `ruff format --check`, `mypy app tests`, `pytest -v`, `pip-audit -r requirements.txt`
   - Frontend: `eslint`, `prettier --check`, `tsc --noEmit`, `vitest run`, `vite build`, `npm audit --omit=dev --audit-level=high`, Playwright E2E + `@axe-core/playwright` WCAG 2.2 AA across Chromium, Firefox, WebKit, and Section 9 viewports.
