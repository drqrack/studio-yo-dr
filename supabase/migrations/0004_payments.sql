-- 0004_payments.sql
-- Payments and the server-authoritative confirm/fail routines the webhook calls.
-- Bookings and bundles are only activated here, never by the client.

-- ─────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────
create type public.payment_provider as enum ('demo', 'paystack');
create type public.payment_status   as enum ('pending', 'success', 'failed', 'abandoned');

-- ─────────────────────────────────────────────────────────────────────────
-- payments
-- ─────────────────────────────────────────────────────────────────────────
create table public.payments (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  booking_id         uuid references public.bookings (id) on delete set null,
  bundle_purchase_id uuid references public.bundle_purchases (id) on delete set null,
  provider           public.payment_provider not null,
  reference          text not null unique,     -- idempotency key
  amount             integer not null,          -- pesewas
  status             public.payment_status not null default 'pending',
  raw                jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint payment_one_purpose check (
    (booking_id is not null and bundle_purchase_id is null) or
    (booking_id is null and bundle_purchase_id is not null)
  )
);
create index payments_user_idx    on public.payments (user_id);
create index payments_booking_idx on public.payments (booking_id);
create index payments_bundle_idx  on public.payments (bundle_purchase_id);

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- Consume bundle hours FIFO (oldest-expiring active purchase first) and write
-- a single negative ledger entry tied to the booking.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.consume_bundle_hours(
  p_user_id uuid, p_hours integer, p_booking_id uuid
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_left integer := p_hours;
  v_rec  record;
  v_take integer;
begin
  if p_hours <= 0 then
    return;
  end if;

  for v_rec in
    select id, hours_remaining
    from public.bundle_purchases
    where user_id = p_user_id and status = 'active' and hours_remaining > 0
    order by expires_at asc
    for update
  loop
    exit when v_left <= 0;
    v_take := least(v_rec.hours_remaining, v_left);
    update public.bundle_purchases
       set hours_remaining = hours_remaining - v_take,
           status = case when hours_remaining - v_take = 0 then 'used_up' else status end
     where id = v_rec.id;
    v_left := v_left - v_take;
  end loop;

  -- Ledger entry (authoritative for get_available_hours).
  insert into public.credits (user_id, type, amount, booking_id, note)
  values (p_user_id, 'bundle_hours', -(p_hours - v_left), p_booking_id, 'Booking used bundle hours');
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- confirm_payment: idempotent. Activates the booking or bundle purchase.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.confirm_payment(p_reference text, p_raw jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_pay     public.payments%rowtype;
  v_booking public.bookings%rowtype;
  v_bundle  public.bundle_purchases%rowtype;
begin
  select * into v_pay from public.payments where reference = p_reference for update;
  if not found then
    raise exception 'payment % not found', p_reference;
  end if;
  if v_pay.status = 'success' then
    return; -- already processed
  end if;

  update public.payments
     set status = 'success', raw = p_raw
   where id = v_pay.id;

  if v_pay.booking_id is not null then
    select * into v_booking from public.bookings where id = v_pay.booking_id for update;
    if v_booking.status = 'pending_payment' then
      update public.bookings
         set status = 'confirmed', expires_at = null
       where id = v_booking.id;
      if v_booking.bundle_hours_used > 0 then
        perform public.consume_bundle_hours(
          v_booking.artist_id, v_booking.bundle_hours_used, v_booking.id);
      end if;
    end if;

  elsif v_pay.bundle_purchase_id is not null then
    select * into v_bundle from public.bundle_purchases where id = v_pay.bundle_purchase_id for update;
    update public.bundle_purchases set status = 'active' where id = v_bundle.id;
    -- Grant the hours into the ledger (only now that it's paid).
    insert into public.credits (user_id, type, amount, source_id, note)
    values (v_bundle.user_id, 'bundle_hours', v_bundle.hours_total, v_bundle.id, 'Bundle purchased');
  end if;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- fail_payment: idempotent. Releases the held slot / cancels the bundle.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.fail_payment(p_reference text, p_raw jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_pay public.payments%rowtype;
begin
  select * into v_pay from public.payments where reference = p_reference for update;
  if not found then
    raise exception 'payment % not found', p_reference;
  end if;
  if v_pay.status in ('success', 'failed') then
    return;
  end if;

  update public.payments set status = 'failed', raw = p_raw where id = v_pay.id;

  if v_pay.booking_id is not null then
    update public.bookings
       set status = 'cancelled'
     where id = v_pay.booking_id and status = 'pending_payment';
  elsif v_pay.bundle_purchase_id is not null then
    update public.bundle_purchases
       set status = 'cancelled'
     where id = v_pay.bundle_purchase_id and status <> 'active';
  end if;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────────────────────────────────────
alter table public.payments enable row level security;

-- Owner reads own payments; admin all. Writes happen via SECURITY DEFINER
-- functions / service role (webhook) only — no user insert/update policy.
create policy payments_read  on public.payments for select
  using (user_id = auth.uid() or public.is_admin());
create policy payments_admin on public.payments for all
  using (public.is_admin()) with check (public.is_admin());
