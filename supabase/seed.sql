-- seed.sql — deterministic demo data for local dev (`supabase db reset`).
-- Creates two engineers, their portfolios/services/availability, three bundles,
-- and two test artists (artist2 referred by artist1). Password for all: password123
--
-- We disable the auth/profile triggers so we can set roles, invite codes and
-- referrers explicitly, then re-enable them.

begin;

alter table auth.users      disable trigger on_auth_user_created;
alter table public.profiles disable trigger profiles_guard_immutables;

-- ── auth.users ──────────────────────────────────────────────────────────────
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_sso_user, is_anonymous
) values
  ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-00000000c001','authenticated','authenticated','drcrack@yodr.test', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Dr. Crack"}'::jsonb, false, false),
  ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-00000000c002','authenticated','authenticated','spaceboy@yodr.test', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Spaceboy"}'::jsonb, false, false),
  ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000a0001','authenticated','authenticated','artist1@yodr.test', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Kwesi A."}'::jsonb, false, false),
  ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-0000000a0002','authenticated','authenticated','artist2@yodr.test', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Mina"}'::jsonb, false, false)
on conflict (id) do nothing;

-- ── auth.identities (email provider) ─────────────────────────────────────────
insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values
  (gen_random_uuid(),'drcrack@yodr.test','00000000-0000-0000-0000-00000000c001', jsonb_build_object('sub','00000000-0000-0000-0000-00000000c001','email','drcrack@yodr.test','email_verified',true), 'email', now(), now(), now()),
  (gen_random_uuid(),'spaceboy@yodr.test','00000000-0000-0000-0000-00000000c002', jsonb_build_object('sub','00000000-0000-0000-0000-00000000c002','email','spaceboy@yodr.test','email_verified',true), 'email', now(), now(), now()),
  (gen_random_uuid(),'artist1@yodr.test','00000000-0000-0000-0000-0000000a0001', jsonb_build_object('sub','00000000-0000-0000-0000-0000000a0001','email','artist1@yodr.test','email_verified',true), 'email', now(), now(), now()),
  (gen_random_uuid(),'artist2@yodr.test','00000000-0000-0000-0000-0000000a0002', jsonb_build_object('sub','00000000-0000-0000-0000-0000000a0002','email','artist2@yodr.test','email_verified',true), 'email', now(), now(), now())
on conflict do nothing;

-- ── profiles ─────────────────────────────────────────────────────────────────
-- Engineers (Spaceboy must exist before artists reference him as assigned engineer).
insert into public.profiles (id, role, stage_name, full_name, invite_code, profile_completed, terms_version, terms_accepted_at, city) values
  ('00000000-0000-0000-0000-00000000c001','engineer','Dr. Crack','Dr. Crack','DRCRACK', true, 'v1', now(), 'Accra'),
  ('00000000-0000-0000-0000-00000000c002','engineer','Spaceboy','Spaceboy','SPACEB', true, 'v1', now(), 'Accra')
on conflict (id) do nothing;

-- Artists (artist2 referred by artist1). Both assigned Spaceboy.
insert into public.profiles (id, role, stage_name, full_name, invite_code, referred_by, assigned_engineer_id, profile_completed, terms_version, terms_accepted_at, genres, city) values
  ('00000000-0000-0000-0000-0000000a0001','artist','Kwesi','Kwesi A.','KWESI1', null, '00000000-0000-0000-0000-00000000c002', true, 'v1', now(), '{Afrobeats}', 'Accra'),
  ('00000000-0000-0000-0000-0000000a0002','artist','Mina','Mina','MINA01', '00000000-0000-0000-0000-0000000a0001', '00000000-0000-0000-0000-00000000c002', true, 'v1', now(), '{Afropop,R&B}', 'Tema')
on conflict (id) do nothing;

-- Record the referral (counts immediately on signup).
insert into public.referrals (inviter_id, invitee_id, method) values
  ('00000000-0000-0000-0000-0000000a0001','00000000-0000-0000-0000-0000000a0002','code')
on conflict (invitee_id) do nothing;

-- ── engineers ────────────────────────────────────────────────────────────────
insert into public.engineers (id, profile_id, slug, title, specialties, bio, gear, is_active) values
  ('00000000-0000-0000-0000-0000000e0001','00000000-0000-0000-0000-00000000c001','dr-crack','Main Producer',
   '{"Beat production","Recording","Arrangement","Vocal tracking"}',
   'Dr. Crack builds beats from the ground up and runs every recording session himself. The beat is always free — you only pay for studio time.',
   '{"Neumann TLM 103","Universal Audio Apollo","Ableton Live","Yamaha HS8 monitors"}', true),
  ('00000000-0000-0000-0000-0000000e0002','00000000-0000-0000-0000-00000000c002','spaceboy','Sound Engineer',
   '{"Mixing","Mastering","Vocal tuning","Stem mastering"}',
   'Spaceboy is every yo Dr. artist''s assigned sound engineer. He mixes and masters per song so your record is release-ready.',
   '{"SSL Fusion","Pro Tools Ultimate","FabFilter Pro bundle","Focal Shape 65"}', true)
on conflict (id) do nothing;

-- ── portfolio items ──────────────────────────────────────────────────────────
insert into public.portfolio_items (engineer_id, title, artist_name, type, embed_url, year, sort_order) values
  ('00000000-0000-0000-0000-0000000e0001','Night Shift','Kwesi A.','youtube','https://www.youtube.com/watch?v=dQw4w9WgXcQ',2024,1),
  ('00000000-0000-0000-0000-0000000e0001','Accra Gold','Mina','youtube','https://www.youtube.com/watch?v=dQw4w9WgXcQ',2024,2),
  ('00000000-0000-0000-0000-0000000e0002','Lowkey (Mix)','Adoma','youtube','https://www.youtube.com/watch?v=dQw4w9WgXcQ',2024,1),
  ('00000000-0000-0000-0000-0000000e0002','Riverside (Master)','J. Papi','youtube','https://www.youtube.com/watch?v=dQw4w9WgXcQ',2024,2)
on conflict do nothing;

-- ── services ─────────────────────────────────────────────────────────────────
insert into public.services (slug, name, engineer_id, pricing_type, price_pesewas, includes_free_beat, is_active, sort_order) values
  ('production-recording','Production & Recording','00000000-0000-0000-0000-00000000c001','hourly',0,true,true,1),
  ('mixing-mastering','Mixing & Mastering','00000000-0000-0000-0000-00000000c002','per_song',50000,false,true,2)
on conflict (slug) do nothing;

-- ── availability: Mon–Sat 10:00–22:00 for both engineers ─────────────────────
insert into public.availability_rules (engineer_id, weekday, start_time, end_time)
select p.id, wd, time '10:00', time '22:00'
from (values
  ('00000000-0000-0000-0000-00000000c001'::uuid),
  ('00000000-0000-0000-0000-00000000c002'::uuid)
) as p(id)
cross join generate_series(1, 6) as wd   -- 1 = Monday … 6 = Saturday
on conflict do nothing;

-- ── bundles ──────────────────────────────────────────────────────────────────
insert into public.bundles (name, description, price_pesewas, hours_included, validity_days, perks, is_active, sort_order) values
  ('Starter','A taste of the studio. Perfect for a single.',95000,3,30,'{"3 studio hours","Free beat production","Valid 30 days"}',true,1),
  ('EP','Enough time to build out a short project.',280000,10,60,'{"10 studio hours","Free beat production","Priority slots","Valid 60 days"}',true,2),
  ('Album','Serious studio time for a full body of work.',600000,24,120,'{"24 studio hours","Free beat production","Priority slots","Valid 120 days"}',true,3)
on conflict do nothing;

-- ── settings: mix price + T&C file path ──────────────────────────────────────
update public.settings
   set mix_master_price = 50000,
       terms_file_path  = 'legal/terms-v1.pdf',
       terms_current_version = 'v1'
 where id;

alter table auth.users      enable trigger on_auth_user_created;
alter table public.profiles enable trigger profiles_guard_immutables;

commit;
