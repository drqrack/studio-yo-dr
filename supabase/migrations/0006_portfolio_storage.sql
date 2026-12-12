-- 0006_portfolio_storage.sql
-- Portfolio items, the public_engineers view (safe public columns only), and
-- Storage buckets + policies.

create type public.portfolio_item_type as enum ('youtube', 'soundcloud', 'audiomack', 'audio');

-- ─────────────────────────────────────────────────────────────────────────
-- portfolio_items
-- ─────────────────────────────────────────────────────────────────────────
create table public.portfolio_items (
  id          uuid primary key default gen_random_uuid(),
  engineer_id uuid not null references public.engineers (id) on delete cascade,
  title       text not null,
  artist_name text,
  type        public.portfolio_item_type not null,
  embed_url   text,         -- for youtube/soundcloud/audiomack
  audio_path  text,         -- for storage-hosted audio (bucket: portfolio)
  cover_path  text,
  year        integer,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index portfolio_items_engineer_idx on public.portfolio_items (engineer_id, sort_order);

create trigger portfolio_items_set_updated_at
  before update on public.portfolio_items
  for each row execute function public.set_updated_at();

alter table public.portfolio_items enable row level security;

-- Public read; the owning engineer and admin manage.
create policy portfolio_read on public.portfolio_items for select using (true);
create policy portfolio_write on public.portfolio_items for all
  using (
    public.is_admin()
    or exists (
      select 1 from public.engineers e
      where e.id = engineer_id and e.profile_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.engineers e
      where e.id = engineer_id and e.profile_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────────────────────
-- public_engineers view: safe public columns only (never phone/socials).
-- Owned by postgres, so it bypasses profiles RLS for just these columns.
-- ─────────────────────────────────────────────────────────────────────────
create or replace view public.public_engineers as
  select
    e.id,
    e.slug,
    e.title,
    e.specialties,
    e.bio,
    e.gear,
    e.hero_image,
    e.is_active,
    p.id   as profile_id,
    p.stage_name,
    p.avatar_url,
    p.city
  from public.engineers e
  join public.profiles p on p.id = e.profile_id
  where e.is_active;

grant select on public.public_engineers to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- Storage buckets
-- ─────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public) values
  ('avatars',      'avatars',      true),
  ('portfolio',    'portfolio',    true),
  ('legal',        'legal',        true),
  ('split-sheets', 'split-sheets', false)
on conflict (id) do nothing;

-- ── avatars: public read; a user manages files under their own uid/ folder ──
create policy "avatars public read" on storage.objects for select
  using (bucket_id = 'avatars');
create policy "avatars write own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ── portfolio: public read; engineer manages their uid/ folder; admin all ──
create policy "portfolio public read" on storage.objects for select
  using (bucket_id = 'portfolio');
create policy "portfolio manage own" on storage.objects for all to authenticated
  using (
    bucket_id = 'portfolio'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  )
  with check (
    bucket_id = 'portfolio'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  );

-- ── legal: public read (T&C PDF); admin write ──
create policy "legal public read" on storage.objects for select
  using (bucket_id = 'legal');
create policy "legal admin write" on storage.objects for all to authenticated
  using (bucket_id = 'legal' and public.is_admin())
  with check (bucket_id = 'legal' and public.is_admin());

-- ── split-sheets: private. Admin manages; parties get signed URLs (service
--    role bypasses RLS to generate them) ──
create policy "split-sheets admin" on storage.objects for all to authenticated
  using (bucket_id = 'split-sheets' and public.is_admin())
  with check (bucket_id = 'split-sheets' and public.is_admin());
