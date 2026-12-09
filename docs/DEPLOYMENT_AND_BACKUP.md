# SplitIt Deployment, Operations & Backup Guide

## 1. Hosting Architecture (100% Free-Tier Ready)

- **Database, Auth, Storage & Realtime:** Supabase (`srziqwcsjyushejcqrkj` in `ap-south-1`, PostgreSQL 17, 16 public tables, all protected with Row Level Security + `avatars` and private `receipts` buckets).
- **Backend API:** Render Web Service defined in [`render.yaml`](../render.yaml) serving FastAPI `/api/v1/*` with health checks on `/api/v1/health` and HSTS + strict CORS to `FRONTEND_ORIGIN`.
- **Frontend PWA:** Vercel static + edge deployment defined in [`vercel.json`](../vercel.json), building `frontend/dist` with Workbox SW caching, SPA routing, and strict Content Security Policy headers.

---

## 2. Step-by-Step Deployment Checklist

### A. Supabase (Already Migrated Through `0009`)

1. Confirm all migrations in [`supabase/migrations/`](../supabase/migrations/) (`0001` through `0009`) are applied (`ACTIVE_HEALTHY`).
2. In **Supabase Dashboard -> Authentication -> URL Configuration**:
   - Set **Site URL** to your Vercel domain (e.g., `https://splitit.vercel.app`).
   - Add **Redirect URLs**:
     - `https://splitit.vercel.app/auth/callback`
     - `https://splitit.vercel.app/reset-password`
     - Keep `http://localhost:5173/auth/callback` and `http://localhost:5173/reset-password` for local dev.
3. Verify **Confirm email** is enabled and **Confirm signup** email renders `{{ .Token }}` for 6-digit OTP verification.
4. Recommended security toggle (Supabase Dashboard -> Auth -> Providers / Password Security): enable **Leaked Password Protection** (HaveIBeenPwned check) when available on your plan.

### B. Render (Backend API)

1. Push repository to GitHub (`main` branch).
2. In Render Dashboard -> **New +** -> **Blueprint** -> connect `Digant08/splitit` (reads [`render.yaml`](../render.yaml)).
3. Fill the secret environment variables (`sync: false`):
   - `DATABASE_URL`: Supabase Postgres pooler URI (`postgresql+asyncpg://...`)
   - `SUPABASE_URL`: `https://<project-ref>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase secret `service_role` key (**backend only — never expose to Vercel/browser**)
   - `FRONTEND_ORIGIN`: your exact Vercel URL (`https://splitit.vercel.app`)
   - Optional: `RESEND_API_KEY` or `SMTP_HOST`/`SMTP_USERNAME`/`SMTP_PASSWORD` for external payment reminder emails (defaults cleanly to `in_app_only` + `mailto:` otherwise).
4. Optional recurring scheduler: configure a daily UTC (`03:30 UTC` = `09:00 IST`) cron trigger calling:
   `POST https://<your-render-service>.onrender.com/api/v1/internal/cron/recurring-due` with header `X-Cron-Secret: <CRON_SECRET>`.

### C. Vercel (Frontend PWA)

1. Import `Digant08/splitit` in Vercel (Vercel reads root [`vercel.json`](../vercel.json)).
2. Configure **Environment Variables** (`Production` + `Preview`):
   - `VITE_API_BASE_URL`: `https://<your-render-service>.onrender.com`
   - `VITE_SUPABASE_URL`: `https://<project-ref>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: Supabase public `anon` / publishable key (**never** `service_role`)
3. Deploy and note the production origin; confirm `FRONTEND_ORIGIN` on Render matches it without a trailing slash.

### D. Post-Deploy Production Smoke & Load Verification

```bash
cd backend
.venv/bin/python scripts/smoke_test.py \
  --api-url https://<your-render-service>.onrender.com \
  --frontend-url https://<your-vercel-app>.vercel.app \
  --cors-origin https://<your-vercel-app>.vercel.app

.venv/bin/python scripts/load_check.py \
  --base-url https://<your-render-service>.onrender.com \
  --requests 100 --concurrency 10
```

---

## 3. Backup, Recovery & Disaster Runbook

### Logical Database Backups (`pg_dump`)

- Supabase Free Tier takes periodic project snapshots without automatic PITR; **schedule weekly logical dumps** before major releases or bulk changes:
  ```bash
  # Direct session connection string (port 5432), schema + data for public & auth-linked references:
  pg_dump "$DIRECT_DATABASE_URL" \
    --format=custom \
    --schema=public \
    --file="splitit-public-$(date +%Y%m%d).dump"
  ```
- Keep dumps encrypted at rest (e.g., `gpg -c splitit-public-*.dump`) and never store dumps inside git.

### Restoring Safely

1. Verify target project schema is on the matching migration revision (`0001`–`0009`).
2. Restore into a staging Supabase branch/project first:
   ```bash
   pg_restore --clean --if-exists --no-owner --dbname="$STAGING_DB_URL" splitit-public-YYYYMMDD.dump
   ```
3. Run `scripts/smoke_test.py` and verify row counts, `group_member_balances`, and sum-integrity triggers (`sum(expense_payers) == amount_paise`, `sum(expense_splits) == amount_paise`).

### Storage Buckets (`avatars` & `receipts`)

- Private receipts live in `receipts` (`public = false`) and avatars in `avatars`.
- Mirror bucket objects periodically using the Supabase CLI or an S3-compatible sync script with your project Storage credentials if offline archival is required.

### Secret Rotation Checklist

- **Compromised `SUPABASE_SERVICE_ROLE_KEY`:** Rotate immediately in Supabase Project Settings -> API, update Render env var, and redeploy `splitit-api`.
- **Compromised `DATABASE_URL` password:** Reset DB password in Supabase Project Settings -> Database and update Render `DATABASE_URL`.
- **Compromised `CRON_SECRET`:** Regenerate secret in Render env vars and update your cron webhook header.
