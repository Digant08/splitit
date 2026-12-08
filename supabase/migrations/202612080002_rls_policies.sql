-- SplitIt Row Level Security (RLS) Policies
-- Enabled on every table as a second safety net beneath FastAPI verification.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_group_member(p_group_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select p_user_id = (select auth.uid())
    and exists (
      select 1
      from public.group_members gm
      where gm.group_id = p_group_id
        and gm.user_id = p_user_id
        and gm.deleted_at is null
    );
$$;

create or replace function private.is_group_admin(p_group_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select p_user_id = (select auth.uid())
    and exists (
      select 1
      from public.group_members gm
      where gm.group_id = p_group_id
        and gm.user_id = p_user_id
        and gm.role = 'admin'
        and gm.deleted_at is null
    );
$$;

revoke all on function private.is_group_member(uuid, uuid) from public, anon;
revoke all on function private.is_group_admin(uuid, uuid) from public, anon;
grant execute on function private.is_group_member(uuid, uuid) to authenticated;
grant execute on function private.is_group_admin(uuid, uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.invites enable row level security;
alter table public.friendships enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_payers enable row level security;
alter table public.expense_splits enable row level security;
alter table public.settlements enable row level security;
alter table public.comments enable row level security;
alter table public.activity_log enable row level security;
alter table public.notifications enable row level security;

-- profiles: users can read co-members/friends and update only their own profile
create policy profiles_select_self_or_shared on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or exists (
    select 1 from public.group_members gm1
    join public.group_members gm2 on gm1.group_id = gm2.group_id
    where gm1.user_id = (select auth.uid())
      and gm2.user_id = profiles.id
      and gm1.deleted_at is null
      and gm2.deleted_at is null
  )
  or exists (
    select 1 from public.friendships f
    where f.deleted_at is null
      and (
        (f.requester_id = (select auth.uid()) and f.addressee_id = profiles.id)
        or (f.addressee_id = (select auth.uid()) and f.requester_id = profiles.id)
      )
  )
);

create policy profiles_insert_self on public.profiles
for insert to authenticated
with check (id = (select auth.uid()));

create policy profiles_update_self on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- groups: visible to active members; created by authenticated user; updated by admins
create policy groups_select_member on public.groups
for select to authenticated
using (deleted_at is null and private.is_group_member(id, (select auth.uid())));

create policy groups_insert_creator on public.groups
for insert to authenticated
with check (created_by = (select auth.uid()));

create policy groups_update_admin on public.groups
for update to authenticated
using (private.is_group_admin(id, (select auth.uid())))
with check (private.is_group_admin(id, (select auth.uid())));

-- group_members
create policy group_members_select_member on public.group_members
for select to authenticated
using (private.is_group_member(group_id, (select auth.uid())));

create policy group_members_insert_admin on public.group_members
for insert to authenticated
with check (private.is_group_admin(group_id, (select auth.uid())));

create policy group_members_update_admin on public.group_members
for update to authenticated
using (private.is_group_admin(group_id, (select auth.uid())))
with check (private.is_group_admin(group_id, (select auth.uid())));

-- invites
create policy invites_select_member on public.invites
for select to authenticated
using (private.is_group_member(group_id, (select auth.uid())));

create policy invites_insert_admin on public.invites
for insert to authenticated
with check (private.is_group_admin(group_id, (select auth.uid())));

create policy invites_update_admin on public.invites
for update to authenticated
using (private.is_group_admin(group_id, (select auth.uid())))
with check (private.is_group_admin(group_id, (select auth.uid())));

create policy invites_delete_admin on public.invites
for delete to authenticated
using (private.is_group_admin(group_id, (select auth.uid())));

-- friendships
create policy friendships_select_party on public.friendships
for select to authenticated
using (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()));

create policy friendships_insert_requester on public.friendships
for insert to authenticated
with check (requester_id = (select auth.uid()));

create policy friendships_update_party on public.friendships
for update to authenticated
using (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()))
with check (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()));

-- expenses (group members or 1:1 creator/participant)
create policy expenses_select_participant on public.expenses
for select to authenticated
using (
  (group_id is not null and private.is_group_member(group_id, (select auth.uid())))
  or (
    group_id is null
    and (
      created_by = (select auth.uid())
      or exists (
        select 1 from public.expense_payers ep
        where ep.expense_id = expenses.id
          and ep.user_id = (select auth.uid())
          and ep.deleted_at is null
      )
      or exists (
        select 1 from public.expense_splits es
        where es.expense_id = expenses.id
          and es.user_id = (select auth.uid())
          and es.deleted_at is null
      )
    )
  )
);

create policy expenses_insert_member on public.expenses
for insert to authenticated
with check (
  created_by = (select auth.uid())
  and (group_id is null or private.is_group_member(group_id, (select auth.uid())))
);

create policy expenses_update_member on public.expenses
for update to authenticated
using (
  created_by = (select auth.uid())
  or (group_id is not null and private.is_group_member(group_id, (select auth.uid())))
)
with check (
  group_id is null or private.is_group_member(group_id, (select auth.uid()))
);

-- expense_payers & expense_splits inherit expense visibility
create policy expense_payers_member on public.expense_payers
for all to authenticated
using (
  exists (
    select 1 from public.expenses e
    where e.id = expense_payers.expense_id
      and (
        (e.group_id is not null and private.is_group_member(e.group_id, (select auth.uid())))
        or e.created_by = (select auth.uid())
        or expense_payers.user_id = (select auth.uid())
      )
  )
)
with check (
  exists (
    select 1 from public.expenses e
    where e.id = expense_payers.expense_id
      and (
        (e.group_id is not null and private.is_group_member(e.group_id, (select auth.uid())))
        or e.created_by = (select auth.uid())
      )
  )
);

create policy expense_splits_member on public.expense_splits
for all to authenticated
using (
  exists (
    select 1 from public.expenses e
    where e.id = expense_splits.expense_id
      and (
        (e.group_id is not null and private.is_group_member(e.group_id, (select auth.uid())))
        or e.created_by = (select auth.uid())
        or expense_splits.user_id = (select auth.uid())
      )
  )
)
with check (
  exists (
    select 1 from public.expenses e
    where e.id = expense_splits.expense_id
      and (
        (e.group_id is not null and private.is_group_member(e.group_id, (select auth.uid())))
        or e.created_by = (select auth.uid())
      )
  )
);

-- settlements
create policy settlements_select_member on public.settlements
for select to authenticated
using (
  from_user_id = (select auth.uid())
  or to_user_id = (select auth.uid())
  or (group_id is not null and private.is_group_member(group_id, (select auth.uid())))
);

create policy settlements_insert_party on public.settlements
for insert to authenticated
with check (
  (from_user_id = (select auth.uid()) or to_user_id = (select auth.uid()))
  and (group_id is null or private.is_group_member(group_id, (select auth.uid())))
);

-- comments
create policy comments_select_member on public.comments
for select to authenticated
using (
  exists (
    select 1 from public.expenses e
    where e.id = comments.expense_id
      and (
        (e.group_id is not null and private.is_group_member(e.group_id, (select auth.uid())))
        or e.created_by = (select auth.uid())
      )
  )
);

create policy comments_insert_author on public.comments
for insert to authenticated
with check (
  author_id = (select auth.uid())
  and exists (
    select 1 from public.expenses e
    where e.id = comments.expense_id
      and (
        (e.group_id is not null and private.is_group_member(e.group_id, (select auth.uid())))
        or e.created_by = (select auth.uid())
      )
  )
);

-- activity_log
create policy activity_log_select_member on public.activity_log
for select to authenticated
using (
  actor_id = (select auth.uid())
  or (group_id is not null and private.is_group_member(group_id, (select auth.uid())))
);

create policy activity_log_insert_actor on public.activity_log
for insert to authenticated
with check (actor_id = (select auth.uid()));

-- notifications
create policy notifications_select_owner on public.notifications
for select to authenticated
using (user_id = (select auth.uid()));

create policy notifications_update_owner on public.notifications
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
