-- 0005_split_sheets.sql
-- Split sheets: one per booking. Percentages must total exactly 100 before a
-- sheet is proposed or agreed, and a session cannot start until it is agreed.

create type public.split_sheet_status as enum (
  'draft', 'proposed', 'changes_requested', 'agreed'
);

-- ─────────────────────────────────────────────────────────────────────────
-- split_sheets
-- ─────────────────────────────────────────────────────────────────────────
create table public.split_sheets (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  song_title text not null,
  status     public.split_sheet_status not null default 'draft',
  pdf_path   text,
  locked_at  timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger split_sheets_set_updated_at
  before update on public.split_sheets
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- split_sheet_parties
-- ─────────────────────────────────────────────────────────────────────────
create table public.split_sheet_parties (
  id             uuid primary key default gen_random_uuid(),
  sheet_id       uuid not null references public.split_sheets (id) on delete cascade,
  profile_id     uuid references public.profiles (id) on delete set null, -- null for external writers
  name           text not null,
  role           text not null,
  percentage     numeric(5,2) not null check (percentage >= 0 and percentage <= 100),
  accepted_at    timestamptz,
  signature_name text,
  change_comment text,
  created_at     timestamptz not null default now()
);
create index split_sheet_parties_sheet_idx   on public.split_sheet_parties (sheet_id);
create index split_sheet_parties_profile_idx on public.split_sheet_parties (profile_id);

-- ─────────────────────────────────────────────────────────────────────────
-- Helpers
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.split_sheet_total(p_sheet_id uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(sum(percentage), 0) from public.split_sheet_parties where sheet_id = p_sheet_id;
$$;

-- Access check (avoids recursive RLS subqueries): user is the booking's artist
-- or engineer, a named party, or an admin.
create or replace function public.can_access_sheet(p_sheet_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or exists (
        select 1
        from public.split_sheets s
        join public.bookings b on b.id = s.booking_id
        where s.id = p_sheet_id
          and (b.artist_id = auth.uid() or b.engineer_id = auth.uid())
      )
      or exists (
        select 1 from public.split_sheet_parties p
        where p.sheet_id = p_sheet_id and p.profile_id = auth.uid()
      );
$$;

-- Enforce sum = 100 when a sheet becomes 'proposed' or 'agreed'; lock on agree.
create or replace function public.split_sheet_status_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status in ('proposed', 'agreed')
     and new.status is distinct from old.status then
    if public.split_sheet_total(new.id) <> 100 then
      raise exception 'split sheet percentages must total exactly 100 (got %)',
        public.split_sheet_total(new.id);
    end if;
  end if;

  if new.status = 'agreed' and old.status is distinct from 'agreed' then
    new.locked_at := now();
  end if;

  return new;
end;
$$;

create trigger split_sheets_status_guard
  before update on public.split_sheets
  for each row execute function public.split_sheet_status_guard();

-- A booking can only enter 'in_progress' once its split sheet is agreed.
create or replace function public.booking_requires_agreed_sheet()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status = 'in_progress' and old.status is distinct from 'in_progress' then
    if not exists (
      select 1 from public.split_sheets
      where booking_id = new.id and status = 'agreed'
    ) then
      raise exception 'cannot start session: split sheet is not agreed';
    end if;
  end if;
  return new;
end;
$$;

create trigger bookings_require_agreed_sheet
  before update on public.bookings
  for each row execute function public.booking_requires_agreed_sheet();

-- ─────────────────────────────────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────────────────────────────────
alter table public.split_sheets        enable row level security;
alter table public.split_sheet_parties enable row level security;

-- split_sheets: involved parties read; booking engineer + admin write/propose.
create policy split_sheets_read on public.split_sheets for select
  using (public.can_access_sheet(id));

create policy split_sheets_write on public.split_sheets for all
  using (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.engineer_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.engineer_id = auth.uid()
    )
  );

-- parties: involved parties read; engineer/admin manage rows; a party may update
-- their own row (to accept / sign / request changes).
create policy split_parties_read on public.split_sheet_parties for select
  using (public.can_access_sheet(sheet_id));

create policy split_parties_manage on public.split_sheet_parties for all
  using (
    public.is_admin()
    or exists (
      select 1 from public.split_sheets s
      join public.bookings b on b.id = s.booking_id
      where s.id = sheet_id and b.engineer_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.split_sheets s
      join public.bookings b on b.id = s.booking_id
      where s.id = sheet_id and b.engineer_id = auth.uid()
    )
  );

create policy split_parties_self_update on public.split_sheet_parties for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
