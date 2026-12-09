-- Phase 3: Partial performance indexes and symmetric active-friendship uniqueness.

create unique index if not exists uq_friendships_active_pair
  on public.friendships (
    least(requester_id, addressee_id),
    greatest(requester_id, addressee_id)
  )
  where deleted_at is null;

create index if not exists idx_group_members_active_user
  on public.group_members (user_id, group_id)
  where deleted_at is null;

create index if not exists idx_group_members_active_group
  on public.group_members (group_id, role)
  where deleted_at is null;

create index if not exists idx_invites_active_code
  on public.invites (code)
  where deleted_at is null and revoked_at is null;

create index if not exists idx_invites_active_group
  on public.invites (group_id, expires_at desc)
  where deleted_at is null;

create index if not exists idx_friendships_active_requester
  on public.friendships (requester_id, status)
  where deleted_at is null;

create index if not exists idx_friendships_active_addressee
  on public.friendships (addressee_id, status)
  where deleted_at is null;
