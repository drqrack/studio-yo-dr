-- 0002_services_bundles.sql
-- Services (what you can book), bundles (prepaid hours), the credits ledger,
-- and app-sent invite emails. Money stays in integer pesewas.

-- ─────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────
create type public.pricing_type        as enum ('hourly', 'per_song');
create type public.bundle_purchase_status as enum ('active', 'expired', 'used_up', 'cancelled');
create type public.credit_type         as enum ('bundle_hours', 'adjustment');

-- ─────────────────────────────────────────────────────────────────────────
-- services  (Production & Recording = hourly w/ free beat; Mixing = per_song)
-- ─────────────────────────────────────────────────────────────────────────
create table public.services (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  name               text not null,
  engineer_id        uuid not null references public.profiles (id) on delete cascade,
  pricing_type       public.pricing_type not null,
  price_pesewas      integer not null default 0,   -- hourly: 0 => use settings.base_hourly_rate; per_song: the song price
  includes_free_beat boolean not null default false,
  is_active          boolean not null default true,
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index services_engineer_idx on public.services (engineer_id);

create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- bundles  (admin-defined offers)
-- ─────────────────────────────────────────────────────────────────────────
create table public.bundles (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  description    text,
  price_pesewas  integer not null,
  hours_included integer not null check (hours_included > 0),
  validity_days  integer not null default 30 check (validity_days > 0),
  perks          text[] not null default '{}',
  is_active      boolean not null default true,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger bundles_set_updated_at
  before update on public.bundles
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- bundle_purchases  (a user's purchased bundle; hours go into credits)
-- ─────────────────────────────────────────────────────────────────────────
create table public.bundle_purchases (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  bundle_id       uuid not null references public.bundles (id),
  hours_total     integer not null check (hours_total > 0),
  hours_remaining integer not null check (hours_remaining >= 0),
  expires_at      timestamptz not null,
  status          public.bundle_purchase_status not null default 'active',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint hours_remaining_le_total check (hours_remaining <= hours_total)
);
create index bundle_purchases_user_idx on public.bundle_purchases (user_id);

create trigger bundle_purchases_set_updated_at
  before update on public.bundle_purchases
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- credits ledger  (append-only; positive = granted, negative = consumed)
-- ─────────────────────────────────────────────────────────────────────────
create table public.credits (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       public.credit_type not null,
  amount     integer not null,            -- hours; +granted / -consumed
  source_id  uuid,                        -- bundle_purchase_id or adjustment ref
  booking_id uuid,                        -- set when consumed by a booking (FK added in 0003)
  note       text,
  created_at timestamptz not null default now()
);
create index credits_user_idx on public.credits (user_id);

-- Remaining bundle hours for a user = sum of the ledger.
create or replace function public.get_available_hours(p_user_id uuid)
returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::int from public.credits where user_id = p_user_id;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- invite_emails  (emails sent from the app's invite page)
-- ─────────────────────────────────────────────────────────────────────────
create table public.invite_emails (
  id         uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references public.profiles (id) on delete cascade,
  email      text not null,
  sent_at    timestamptz not null default now()
);
create index invite_emails_inviter_idx on public.invite_emails (inviter_id);

-- ─────────────────────────────────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────────────────────────────────
alter table public.services         enable row level security;
alter table public.bundles          enable row level security;
alter table public.bundle_purchases enable row level security;
alter table public.credits          enable row level security;
alter table public.invite_emails    enable row level security;

-- services: public read of active; admin write.
create policy services_read  on public.services for select using (is_active or public.is_admin());
create policy services_admin on public.services for all
  using (public.is_admin()) with check (public.is_admin());

-- bundles: public read of active; admin write.
create policy bundles_read  on public.bundles for select using (is_active or public.is_admin());
create policy bundles_admin on public.bundles for all
  using (public.is_admin()) with check (public.is_admin());

-- bundle_purchases: owner reads own; admin all. Writes go through server/webhook.
create policy bundle_purchases_read  on public.bundle_purchases for select
  using (user_id = auth.uid() or public.is_admin());
create policy bundle_purchases_admin on public.bundle_purchases for all
  using (public.is_admin()) with check (public.is_admin());

-- credits: owner reads own; admin all. Writes via SECURITY DEFINER fns / admin.
create policy credits_read  on public.credits for select
  using (user_id = auth.uid() or public.is_admin());
create policy credits_admin on public.credits for all
  using (public.is_admin()) with check (public.is_admin());

-- invite_emails: owner reads/creates own; admin all.
create policy invite_emails_read on public.invite_emails for select
  using (inviter_id = auth.uid() or public.is_admin());
create policy invite_emails_insert on public.invite_emails for insert
  with check (inviter_id = auth.uid());
create policy invite_emails_admin on public.invite_emails for all
  using (public.is_admin()) with check (public.is_admin());
