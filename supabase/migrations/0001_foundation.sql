-- 0001_foundation.sql
-- yo Dr. — identity & referral foundation.
-- Money is stored as INTEGER pesewas (GH₵ 1 = 100). Display as "GH₵ 350". TZ: Africa/Accra.
-- RLS is enabled on every table. User rows are created by SECURITY DEFINER triggers only,
-- so clients can never forge role, invite_code or referrer.

-- ─────────────────────────────────────────────────────────────────────────
-- 1. Extensions
-- ─────────────────────────────────────────────────────────────────────────
create extension if not exists btree_gist;   -- bookings exclusion constraint (migration 0003)
create extension if not exists pgcrypto;      -- gen_random_uuid()

-- ─────────────────────────────────────────────────────────────────────────
-- 2. Enums
-- ─────────────────────────────────────────────────────────────────────────
create type public.user_role as enum ('artist', 'engineer', 'admin');

-- ─────────────────────────────────────────────────────────────────────────
-- 3. Shared helpers
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- SECURITY DEFINER so it can read profiles without tripping RLS recursion.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- URL-safe, unambiguous 6-char code (no 0/O/1/I), retried on collision.
create or replace function public.generate_invite_code()
returns text language plpgsql as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i int;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where invite_code = code);
  end loop;
  return code;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 4. settings (single row)
-- ─────────────────────────────────────────────────────────────────────────
create table public.settings (
  id                    boolean primary key default true,
  base_hourly_rate      integer not null default 35000,   -- pesewas = GH₵ 350.00
  mix_master_price      integer not null default 0,        -- pesewas; [MIX_MASTER_PRICE] placeholder
  terms_current_version text    not null default 'v1',
  terms_file_path       text,
  cancellation_hours    integer not null default 24,
  slot_hold_minutes     integer not null default 15,
  updated_at            timestamptz not null default now(),
  constraint settings_singleton check (id = true)
);
insert into public.settings (id) values (true);

create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- 5. profiles  (id = auth.users.id)
-- ─────────────────────────────────────────────────────────────────────────
create table public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  role                 public.user_role not null default 'artist',
  stage_name           text,
  full_name            text,
  phone                text,
  genres               text[]  not null default '{}',
  city                 text,
  bio                  text,
  avatar_url           text,
  socials              jsonb   not null default '{}'::jsonb,
  invite_code          text    not null unique,
  referred_by          uuid references public.profiles (id),
  assigned_engineer_id uuid references public.profiles (id),
  profile_completed    boolean not null default false,
  terms_version        text,
  terms_accepted_at    timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint no_self_referral check (referred_by is null or referred_by <> id)
);
create index profiles_referred_by_idx on public.profiles (referred_by);
create index profiles_role_idx        on public.profiles (role);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Immutability + role protection (abuse controls from the spec).
create or replace function public.guard_profile_immutables()
returns trigger language plpgsql as $$
begin
  if new.invite_code is distinct from old.invite_code then
    raise exception 'invite_code is immutable';
  end if;
  if new.referred_by is distinct from old.referred_by then
    raise exception 'referred_by cannot be changed after signup';
  end if;
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'role can only be changed by an admin';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_immutables
  before update on public.profiles
  for each row execute function public.guard_profile_immutables();

-- ─────────────────────────────────────────────────────────────────────────
-- 6. engineers
-- ─────────────────────────────────────────────────────────────────────────
create table public.engineers (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null unique references public.profiles (id) on delete cascade,
  slug        text not null unique,
  title       text not null,
  specialties text[] not null default '{}',
  bio         text,
  gear        text[] not null default '{}',
  hero_image  text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger engineers_set_updated_at
  before update on public.engineers
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- 7. discount_tiers  (admin-editable; seeded 5→10, 10→20, 15→30)
-- ─────────────────────────────────────────────────────────────────────────
create table public.discount_tiers (
  id           uuid primary key default gen_random_uuid(),
  min_invites  integer not null unique,
  discount_pct numeric(5,2) not null check (discount_pct >= 0 and discount_pct <= 100),
  is_active    boolean not null default true
);
insert into public.discount_tiers (min_invites, discount_pct) values
  (5, 10), (10, 20), (15, 30);

-- ─────────────────────────────────────────────────────────────────────────
-- 8. referrals  (one referrer per invitee; inserted only by handle_new_user)
-- ─────────────────────────────────────────────────────────────────────────
create table public.referrals (
  id         uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references public.profiles (id) on delete cascade,
  invitee_id uuid not null unique references public.profiles (id) on delete cascade,
  method     text not null check (method in ('code', 'email')),
  created_at timestamptz not null default now(),
  constraint referral_no_self check (inviter_id <> invitee_id)
);
create index referrals_inviter_idx on public.referrals (inviter_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 9. New-user handler: create profile, mint invite code, resolve "Who
--    invited you?" (code OR email), assign Spaceboy, record the referral.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, auth as $$
declare
  ref_input   text;
  inviter_id  uuid;
  ref_method  text;
  spaceboy_id uuid;
begin
  ref_input := nullif(btrim(new.raw_user_meta_data ->> 'referrer'), '');

  if ref_input is not null then
    -- Try invite code first…
    select id into inviter_id
    from public.profiles
    where upper(invite_code) = upper(ref_input)
    limit 1;

    if inviter_id is not null then
      ref_method := 'code';
    else
      -- …then fall back to email.
      select p.id into inviter_id
      from public.profiles p
      join auth.users u on u.id = p.id
      where lower(u.email) = lower(ref_input)
      limit 1;
      if inviter_id is not null then
        ref_method := 'email';
      end if;
    end if;

    -- No self-referral (signup still proceeds without a referrer).
    if inviter_id = new.id then
      inviter_id := null;
      ref_method := null;
    end if;
  end if;

  -- Every artist is auto-assigned Spaceboy as sound engineer (if seeded).
  select profile_id into spaceboy_id
  from public.engineers where slug = 'spaceboy' limit 1;

  insert into public.profiles (
    id, role, invite_code, referred_by, assigned_engineer_id,
    stage_name, full_name, phone
  ) values (
    new.id,
    'artist',
    public.generate_invite_code(),
    inviter_id,
    spaceboy_id,
    nullif(btrim(new.raw_user_meta_data ->> 'stage_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'phone'), '')
  );

  -- Count the referral immediately on signup.
  if inviter_id is not null then
    insert into public.referrals (inviter_id, invitee_id, method)
    values (inviter_id, new.id, ref_method)
    on conflict (invitee_id) do nothing;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────
-- 10. Referral count + current discount
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.get_referral_count(p_user_id uuid)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from public.referrals where inviter_id = p_user_id;
$$;

create or replace function public.get_referral_discount(p_user_id uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(max(t.discount_pct), 0)
  from public.discount_tiers t
  where t.is_active
    and t.min_invites <= public.get_referral_count(p_user_id);
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 11. Row Level Security
-- ─────────────────────────────────────────────────────────────────────────
alter table public.settings       enable row level security;
alter table public.profiles       enable row level security;
alter table public.engineers      enable row level security;
alter table public.discount_tiers enable row level security;
alter table public.referrals      enable row level security;

-- settings: public read, admin write.
create policy settings_read  on public.settings for select using (true);
create policy settings_admin on public.settings for all
  using (public.is_admin()) with check (public.is_admin());

-- profiles: self read/update, admin everything. No INSERT policy — rows come
-- from handle_new_user only. (Public engineer display uses the engineers table
-- / a public_engineers view added in migration 0006, so phone etc. stay private.)
create policy profiles_self_read   on public.profiles for select using (id = auth.uid());
create policy profiles_self_update on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_all   on public.profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- engineers: public read of active rows, engineer updates own, admin all.
create policy engineers_read        on public.engineers for select
  using (is_active or public.is_admin());
create policy engineers_self_update on public.engineers for update
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy engineers_admin_all   on public.engineers for all
  using (public.is_admin()) with check (public.is_admin());

-- discount_tiers: public read (dashboard shows tiers), admin write.
create policy tiers_read  on public.discount_tiers for select using (true);
create policy tiers_admin on public.discount_tiers for all
  using (public.is_admin()) with check (public.is_admin());

-- referrals: inviter & invitee see their own; admin all. No user INSERT — the
-- SECURITY DEFINER trigger is the only writer, so referrals can't be forged.
create policy referrals_read  on public.referrals for select
  using (inviter_id = auth.uid() or invitee_id = auth.uid() or public.is_admin());
create policy referrals_admin on public.referrals for all
  using (public.is_admin()) with check (public.is_admin());
