-- SplitIt Initial PostgreSQL / Supabase Migration
-- Enforces integer-paise money rules, UTC timestamps, soft deletes, FKs, and indexes.

create extension if not exists "pgcrypto";

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. profiles (mirrors auth.users id)
create table public.profiles (
  id uuid primary key,
  email text not null unique,
  full_name text not null,
  upi_id text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 2. groups
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  group_type text not null check (group_type in ('room', 'trip', 'mess', 'club', 'other')),
  simplify_debts boolean not null default true,
  archived_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_groups_created_by on public.groups (created_by);
create trigger trg_groups_updated_at
before update on public.groups
for each row execute function public.set_updated_at();

-- 3. group_members
create table public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (group_id, user_id)
);

create index idx_group_members_group_id on public.group_members (group_id);
create index idx_group_members_user_id on public.group_members (user_id);
create trigger trg_group_members_updated_at
before update on public.group_members
for each row execute function public.set_updated_at();

-- 4. invites
create table public.invites (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  code text not null unique,
  created_by uuid not null references public.profiles(id) on delete restrict,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_invites_group_id on public.invites (group_id);
create index idx_invites_created_by on public.invites (created_by);
create trigger trg_invites_updated_at
before update on public.invites
for each row execute function public.set_updated_at();

-- 5. friendships
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('pending', 'accepted', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (requester_id <> addressee_id),
  unique (requester_id, addressee_id)
);

create index idx_friendships_requester_id on public.friendships (requester_id);
create index idx_friendships_addressee_id on public.friendships (addressee_id);
create trigger trg_friendships_updated_at
before update on public.friendships
for each row execute function public.set_updated_at();

-- 6. expenses
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete restrict,
  description text not null check (length(trim(description)) > 0),
  category text not null,
  split_type text not null check (split_type in ('equal', 'exact', 'percentage', 'shares')),
  amount_paise bigint not null check (amount_paise > 0),
  occurred_at timestamptz not null,
  notes text not null default '',
  receipt_path text,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_expenses_group_date on public.expenses (group_id, occurred_at desc);
create index idx_expenses_created_by on public.expenses (created_by);
create trigger trg_expenses_updated_at
before update on public.expenses
for each row execute function public.set_updated_at();

-- 7. expense_payers
create table public.expense_payers (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (expense_id, user_id)
);

create index idx_expense_payers_expense_id on public.expense_payers (expense_id);
create index idx_expense_payers_user_id on public.expense_payers (user_id);
create trigger trg_expense_payers_updated_at
before update on public.expense_payers
for each row execute function public.set_updated_at();

-- 8. expense_splits
create table public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  percentage_bp integer check (percentage_bp is null or percentage_bp > 0),
  shares integer check (shares is null or shares > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (expense_id, user_id)
);

create index idx_expense_splits_expense_id on public.expense_splits (expense_id);
create index idx_expense_splits_user_id on public.expense_splits (user_id);
create trigger trg_expense_splits_updated_at
before update on public.expense_splits
for each row execute function public.set_updated_at();

-- 9. settlements
create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups(id) on delete cascade,
  from_user_id uuid not null references public.profiles(id) on delete restrict,
  to_user_id uuid not null references public.profiles(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  method text not null check (method in ('upi', 'cash')),
  note text not null default '',
  settled_at timestamptz not null default now(),
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (from_user_id <> to_user_id)
);

create index idx_settlements_group_date on public.settlements (group_id, settled_at desc);
create index idx_settlements_from_user_id on public.settlements (from_user_id);
create index idx_settlements_to_user_id on public.settlements (to_user_id);
create trigger trg_settlements_updated_at
before update on public.settlements
for each row execute function public.set_updated_at();

-- 10. comments
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (length(trim(body)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_comments_expense_id on public.comments (expense_id);
create index idx_comments_author_id on public.comments (author_id);
create trigger trg_comments_updated_at
before update on public.comments
for each row execute function public.set_updated_at();

-- 11. activity_log
create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  action text not null,
  entity_type text not null,
  entity_id uuid not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_activity_log_group_id on public.activity_log (group_id, created_at desc);
create index idx_activity_log_actor_id on public.activity_log (actor_id);
create trigger trg_activity_log_updated_at
before update on public.activity_log
for each row execute function public.set_updated_at();

-- 12. notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_id uuid references public.activity_log(id) on delete set null,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_notifications_user_id on public.notifications (user_id, created_at desc);
create index idx_notifications_activity_id on public.notifications (activity_id);
create trigger trg_notifications_updated_at
before update on public.notifications
for each row execute function public.set_updated_at();

-- Transactional deferred integrity check:
-- Ensures sum(payers) == expense.amount_paise, sum(splits) == expense.amount_paise,
-- and all participants belong to the group when group_id is set.
create or replace function public.verify_expense_integrity()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_expense_id uuid;
  v_expense record;
  v_payers_sum bigint;
  v_splits_sum bigint;
begin
  if tg_table_name = 'expenses' then
    v_expense_id := coalesce(new.id, old.id);
  else
    v_expense_id := coalesce(new.expense_id, old.expense_id);
  end if;

  select id, group_id, created_by, amount_paise, deleted_at
  into v_expense
  from public.expenses
  where id = v_expense_id;

  if not found or v_expense.deleted_at is not null then
    return null;
  end if;

  select coalesce(sum(amount_paise), 0)
  into v_payers_sum
  from public.expense_payers
  where expense_id = v_expense_id and deleted_at is null;

  select coalesce(sum(amount_paise), 0)
  into v_splits_sum
  from public.expense_splits
  where expense_id = v_expense_id and deleted_at is null;

  if v_payers_sum <> v_expense.amount_paise then
    raise exception 'Expense % payer sum (%) must equal expense total (%)',
      v_expense_id, v_payers_sum, v_expense.amount_paise;
  end if;

  if v_splits_sum <> v_expense.amount_paise then
    raise exception 'Expense % split sum (%) must equal expense total (%)',
      v_expense_id, v_splits_sum, v_expense.amount_paise;
  end if;

  if v_expense.group_id is not null then
    if not exists (
      select 1 from public.group_members gm
      where gm.group_id = v_expense.group_id
        and gm.user_id = v_expense.created_by
        and gm.deleted_at is null
    ) then
      raise exception 'Expense actor % is not an active member of group %',
        v_expense.created_by, v_expense.group_id;
    end if;

    if exists (
      select 1 from public.expense_payers ep
      where ep.expense_id = v_expense_id
        and ep.deleted_at is null
        and not exists (
          select 1 from public.group_members gm
          where gm.group_id = v_expense.group_id
            and gm.user_id = ep.user_id
            and gm.deleted_at is null
        )
    ) then
      raise exception 'All expense payers must be active members of group %',
        v_expense.group_id;
    end if;

    if exists (
      select 1 from public.expense_splits es
      where es.expense_id = v_expense_id
        and es.deleted_at is null
        and not exists (
          select 1 from public.group_members gm
          where gm.group_id = v_expense.group_id
            and gm.user_id = es.user_id
            and gm.deleted_at is null
        )
    ) then
      raise exception 'All expense splits must belong to active members of group %',
        v_expense.group_id;
    end if;
  end if;

  return null;
end;
$$;

create constraint trigger trg_verify_expense_on_expenses
after insert or update on public.expenses
deferrable initially deferred
for each row execute function public.verify_expense_integrity();

create constraint trigger trg_verify_expense_on_payers
after insert or update or delete on public.expense_payers
deferrable initially deferred
for each row execute function public.verify_expense_integrity();

create constraint trigger trg_verify_expense_on_splits
after insert or update or delete on public.expense_splits
deferrable initially deferred
for each row execute function public.verify_expense_integrity();

-- Dynamic balance view (never stored as running totals)
create or replace view public.group_member_balances
with (security_invoker = true) as
with member_flows as (
  select gm.group_id, gm.user_id, 0::bigint as delta_paise
  from public.group_members gm
  where gm.deleted_at is null

  union all

  select e.group_id, ep.user_id, ep.amount_paise as delta_paise
  from public.expense_payers ep
  join public.expenses e on e.id = ep.expense_id
  where e.group_id is not null
    and e.deleted_at is null
    and ep.deleted_at is null

  union all

  select e.group_id, es.user_id, -es.amount_paise as delta_paise
  from public.expense_splits es
  join public.expenses e on e.id = es.expense_id
  where e.group_id is not null
    and e.deleted_at is null
    and es.deleted_at is null

  union all

  select s.group_id, s.from_user_id as user_id, s.amount_paise as delta_paise
  from public.settlements s
  where s.group_id is not null
    and s.deleted_at is null

  union all

  select s.group_id, s.to_user_id as user_id, -s.amount_paise as delta_paise
  from public.settlements s
  where s.group_id is not null
    and s.deleted_at is null
)
select
  group_id,
  user_id,
  coalesce(sum(delta_paise), 0)::bigint as net_paise
from member_flows
group by group_id, user_id;

create or replace function public.calculate_group_member_balances(p_group_id uuid)
returns table (user_id uuid, net_paise bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select user_id, net_paise
  from public.group_member_balances
  where group_id = p_group_id;
$$;
