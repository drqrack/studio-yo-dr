# yo Dr. — studio booking & artist platform

Book studio time with **Dr. Crack** (production & recording) and **Spaceboy**
(mixing & mastering). Artists sign up, invite friends for referral discounts,
agree split sheets, buy bundles and book sessions — all in one Next.js app
backed by Supabase.

- **Currency:** GHS, displayed `GH₵ 350`. Money stored as integer **pesewas**
  (GH₵ 1 = 100).
- **Timezone:** Africa/Accra.

## Tech stack

| Layer | Choice |
|-------|--------|
| App | Next.js 15 (App Router, TypeScript), Server Actions, Route Handlers |
| UI | Tailwind CSS, shadcn/ui, lucide-react, react-hook-form + zod, date-fns |
| Backend | Supabase Postgres, Auth, Row Level Security, Storage, triggers |
| Payments | `DemoPaymentProvider` now, `PaystackPaymentProvider` later (same interface) |
| Email | Supabase Auth emails + Resend (confirmations, invites) |
| PDF | `@react-pdf/renderer` (split sheets) |
| Hosting | Vercel + Supabase cloud |

## Prerequisites

- Node.js 20+ and npm
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase` works via the dev dependency)
- Docker Desktop (for `supabase start`)

## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
#   Fill in Supabase + Resend keys (see below).

# 3. Start Supabase locally (Postgres, Auth, Storage, Studio)
npx supabase start

# 4. Apply migrations and seed
npx supabase db reset        # runs supabase/migrations/* then supabase/seed.sql

# 5. Generate DB types
npm run db:types

# 6. Run the app
npm run dev                  # http://localhost:3000
```

`npx supabase start` prints your local `API URL`, `anon key` and
`service_role key` — copy them into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
```

Local Auth emails (signup/reset) are captured by Inbucket at
<http://localhost:54324>.

## Environment variables

See [`.env.example`](.env.example). Server-only secrets
(`SUPABASE_SERVICE_ROLE_KEY`, `PAYSTACK_SECRET_KEY`, `RESEND_API_KEY`) must
never be exposed to the client.

## Switching demo → Paystack

Payments go through a provider interface in [`lib/payments`](lib/payments). The
rest of the app only ever calls `initializePayment` / `verifyPayment` and
reacts to the `/api/payments/webhook` route, so the switch is config-only:

1. Set `PAYMENT_PROVIDER=paystack`.
2. Set `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`.
3. Point the Paystack dashboard webhook at `https://<your-site>/api/payments/webhook`.

Webhook handling is idempotent (unique payment `reference`), and bookings /
bundles are confirmed **only** after a verified successful payment — never by
the client.

## Deploy (Vercel + Supabase cloud)

1. Create a Supabase project; run `npx supabase link` then
   `npx supabase db push` to apply migrations.
2. Import the repo into Vercel.
3. Add the env vars from `.env.example` in the Vercel project settings
   (use the cloud project's URL/keys and `NEXT_PUBLIC_SITE_URL=https://<domain>`).
4. Deploy. Add the Supabase Auth redirect URL `https://<domain>/auth/callback`.

## Project structure

```
app/        routes: (public), (auth), (artist), studio, admin, api/*
components/  ui/ (shadcn), brand/, site/, booking/, split-sheet/
lib/         supabase/, payments/, pricing/, pdf/, email/, ics/, validation/
supabase/    migrations/, seed.sql, config.toml
public/brand logos, icon, studio background
tests/       unit/ (Vitest), e2e/ (Playwright)
```

## Tests

```bash
npm test          # Vitest unit tests (pricing, referrals, split-sum)
npm run test:e2e  # Playwright happy-path
```

## Milestones

1. ✅ Setup, brand theme, layout, landing, team portfolio pages.
2. Supabase schema, RLS, triggers, seed; auth + onboarding + T&C.
3. Referrals: codes, counting, tiers, dashboard progress, invite page.
4. Booking engine: availability, slots, quoting, double-booking protection.
5. Demo payment provider + webhook + emails + .ics (Paystack stubbed).
6. Split sheets: propose/accept/lock, PDF, "no session before agreement".
7. Engineer studio dashboard and admin panel.
8. Polish, tests, README, deploy.
