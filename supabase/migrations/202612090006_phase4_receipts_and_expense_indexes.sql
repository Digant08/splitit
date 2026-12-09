-- Phase 4: Private receipts storage bucket and cursor pagination indexes

-- Private receipts bucket: max 5 MB images (JPEG, PNG, WebP), accessed via signed URLs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'receipts',
  'receipts',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy receipts_owner_select on storage.objects
for select to authenticated
using (
  bucket_id = 'receipts'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy receipts_owner_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'receipts'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy receipts_owner_update on storage.objects
for update to authenticated
using (
  bucket_id = 'receipts'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
)
with check (
  bucket_id = 'receipts'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy receipts_owner_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'receipts'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

-- Cursor-pagination & active lookup indexes (PostgreSQL best practices)
create index if not exists idx_expenses_active_group_occurred
  on public.expenses (group_id, occurred_at desc, id desc)
  where deleted_at is null;

create index if not exists idx_expenses_active_direct_occurred
  on public.expenses (occurred_at desc, id desc)
  where group_id is null and deleted_at is null;

create index if not exists idx_expenses_active_category
  on public.expenses (category)
  where deleted_at is null;

create index if not exists idx_comments_active_expense_created
  on public.comments (expense_id, created_at asc, id asc)
  where deleted_at is null;

create index if not exists idx_activity_log_active_group_created
  on public.activity_log (group_id, created_at desc, id desc)
  where deleted_at is null;
