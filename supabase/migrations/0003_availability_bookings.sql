-- 0003_availability_bookings.sql
-- Engineer availability, blackout dates, bookings (with DB-level double-booking
-- protection), and the server-authoritative price quote function.

-- ─────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────
create type public.booking_status as enum (
  'pending_payment', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'
);

-- ─────────────────────────────────────────────────────────────────────────
-- availability_rules  (weekly recurring windows per engineer)
-- ─────────────────────────────────────────────────────────────────────────
create table public.availability_rules (
  id          uuid primary key default gen_random_uuid(),
  engineer_id uuid not null references public.profiles (id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6), -- 0 = Sunday
  start_time  time not null,
  end_time    time not null,
  created_at  timestamptz not null default now(),
  constraint availability_time_order check (start_time < end_time)
);
create index availability_rules_engineer_idx on public.availability_rules (engineer_id);

-- ─────────────────────────────────────────────────────────────────────────
-- blackout_dates  (engineer-specific or studio-wide when engineer_id is null)
-- ─────────────────────────────────────────────────────────────────────────
create table public.blackout_dates (
  id          uuid primary key default gen_random_uuid(),
  engineer_id uuid references public.profiles (id) on delete cascade,
  date        date not null,
  reason      text,
  created_at  timestamptz not null default now()
);
create index blackout_dates_engineer_idx on public.blackout_dates (engineer_id);

-- ─────────────────────────────────────────────────────────────────────────
-- bookings
-- ─────────────────────────────────────────────────────────────────────────
create table public.bookings (
  id                uuid primary key default gen_random_uuid(),
  artist_id         uuid not null references public.profiles (id) on delete cascade,
  engineer_id       uuid not null references public.profiles (id),
  service_id        uuid not null references public.services (id),
  song_title        text not null,
  start_at          timestamptz not null,
  end_at            timestamptz not null,
  hours             integer not null check (hours between 1 and 8),
  status            public.booking_status not null default 'pending_payment',
  hourly_rate       integer not null default 0,
  subtotal          integer not null default 0,
  discount_pct      numeric(5,2) not null default 0,
  discount_amount   integer not null default 0,
  bundle_hours_used integer not null default 0,
  total             integer not null default 0,
  expires_at        timestamptz,              -- slot-hold expiry for pending_payment
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint booking_time_order check (start_at < end_at),

  -- DB-enforced: no two *active* bookings overlap for the same engineer.
  constraint bookings_no_overlap exclude using gist (
    engineer_id with =,
    tstzrange(start_at, end_at) with &&
  ) where (status in ('pending_payment', 'confirmed', 'in_progress', 'completed'))
);
create index bookings_artist_idx   on public.bookings (artist_id);
create index bookings_engineer_idx on public.bookings (engineer_id, start_at);
create index bookings_status_idx   on public.bookings (status);

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- credits.booking_id references bookings (FK deferred from 0002).
alter table public.credits
  add constraint credits_booking_fk
  foreign key (booking_id) references public.bookings (id) on delete set null;

-- ─────────────────────────────────────────────────────────────────────────
-- quote_booking: the ONLY source of truth for prices. Clients never set them.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.quote_booking(
  p_artist_id  uuid,
  p_service_id uuid,
  p_hours      integer,
  p_use_bundle boolean default true
)
returns table (
  pricing_type       public.pricing_type,
  includes_free_beat boolean,
  hourly_rate        integer,
  hours              integer,
  bundle_hours_used  integer,
  chargeable_hours   integer,
  subtotal           integer,
  discount_pct       numeric,
  discount_amount    integer,
  total              integer
)
language plpgsql stable security definer set search_path = public as $$
declare
  v_service   public.services%rowtype;
  v_base_rate integer;
  v_rate      integer;
  v_pct       numeric;
  v_avail     integer;
  v_bundle    integer := 0;
  v_charge_hrs integer;
  v_subtotal  integer;
  v_discount  integer;
begin
  select * into v_service from public.services where id = p_service_id and is_active;
  if not found then
    raise exception 'service % not found or inactive', p_service_id;
  end if;

  select base_hourly_rate into v_base_rate from public.settings where id;

  v_pct := public.get_referral_discount(p_artist_id);

  if v_service.pricing_type = 'hourly' then
    v_rate := coalesce(nullif(v_service.price_pesewas, 0), v_base_rate);

    -- bundle hours (studio hours) are prepaid: they reduce chargeable hours.
    if p_use_bundle then
      v_avail := public.get_available_hours(p_artist_id);
      v_bundle := least(greatest(v_avail, 0), p_hours);
    end if;
    v_charge_hrs := greatest(p_hours - v_bundle, 0);

    v_subtotal := v_rate * v_charge_hrs;
  else
    -- per_song: one song per booking; hours are for scheduling only.
    v_rate       := v_service.price_pesewas;
    v_charge_hrs := p_hours;
    v_subtotal   := v_service.price_pesewas;
  end if;

  v_discount := round(v_subtotal * v_pct / 100.0);

  return query select
    v_service.pricing_type,
    v_service.includes_free_beat,
    v_rate,
    p_hours,
    v_bundle,
    v_charge_hrs,
    v_subtotal,
    v_pct,
    v_discount,
    (v_subtotal - v_discount);
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- Expire stale slot holds (called by the app cron / route handler).
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.expire_stale_bookings()
returns integer language plpgsql security definer set search_path = public as $$
declare
  n integer;
begin
  with expired as (
    update public.bookings
       set status = 'cancelled'
     where status = 'pending_payment'
       and expires_at is not null
       and expires_at < now()
    returning id
  )
  select count(*) into n from expired;
  return n;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────────────────────────────────
alter table public.availability_rules enable row level security;
alter table public.blackout_dates     enable row level security;
alter table public.bookings           enable row level security;

-- availability & blackout: public read (needed to compute open slots); the
-- owning engineer and admin can write.
create policy availability_read  on public.availability_rules for select using (true);
create policy availability_write on public.availability_rules for all
  using (engineer_id = auth.uid() or public.is_admin())
  with check (engineer_id = auth.uid() or public.is_admin());

create policy blackout_read  on public.blackout_dates for select using (true);
create policy blackout_write on public.blackout_dates for all
  using (engineer_id = auth.uid() or public.is_admin())
  with check (engineer_id = auth.uid() or public.is_admin());

-- bookings: artist sees own; engineer sees theirs; admin all.
create policy bookings_read on public.bookings for select
  using (artist_id = auth.uid() or engineer_id = auth.uid() or public.is_admin());

-- Artists create their own bookings (prices are overwritten server-side from
-- quote_booking; see the booking server action).
create policy bookings_insert on public.bookings for insert
  with check (artist_id = auth.uid());

-- Artists may update their own booking only to cancel it; engineers update
-- status on theirs; admin all. (Column-level price protection is handled in
-- the server action + the in_progress guard added in 0005.)
create policy bookings_update on public.bookings for update
  using (artist_id = auth.uid() or engineer_id = auth.uid() or public.is_admin())
  with check (artist_id = auth.uid() or engineer_id = auth.uid() or public.is_admin());

create policy bookings_admin on public.bookings for all
  using (public.is_admin()) with check (public.is_admin());
