-- Phase 5: Partial indexes for active settlements and notifications inbox

create index if not exists idx_settlements_active_group_settled
  on public.settlements (group_id, settled_at desc, id desc)
  where deleted_at is null;

create index if not exists idx_settlements_active_direct_settled
  on public.settlements (settled_at desc, id desc)
  where group_id is null and deleted_at is null;

create index if not exists idx_notifications_active_user_created
  on public.notifications (user_id, created_at desc, id desc)
  where deleted_at is null;

create index if not exists idx_notifications_unread_user
  on public.notifications (user_id)
  where read_at is null and deleted_at is null;
