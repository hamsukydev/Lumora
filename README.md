# Lumora — SMM panel (Next.js)

A premium social media growth panel: users fund a naira wallet with Paystack, place orders from your service catalogue, and orders are fulfilled through any wholesale SMM supplier that uses the standard **API v2**.

**Stack:** Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS v4 · PostgreSQL + Drizzle ORM · Paystack · JWT cookie auth · Vercel Cron

## Features

**Customers**
- Landing page with live "from" prices per platform
- Register / sign in
- Overview with a balance card, stats and recent orders
- New order: platform → category → service, live total, balance check
- Orders list with status filters and pagination
- Wallet with Paystack top-up (card, bank transfer, USSD) and a full ledger
- Searchable price list

**Admin** (`/admin`)
- Revenue, deposits, customer balances, open orders, supplier balance
- Pricing: FX rate plus markup %, re-prices the whole catalogue in one click
- Sync services from the supplier; set a custom price per service (locked against re-sync); enable or disable services
- All orders, with manual status sync
- Customers with spend and manual balance adjustments (logged)

**Money safety**
- All money is stored in kobo (integers), never floats
- Wallet debits are atomic (`balance >= charge` is checked inside the update)
- The Paystack webhook is HMAC-verified and idempotent (it credits once per reference). The callback page also verifies, in case the webhook is slow.
- Supplier rejects an order → instant full refund
- Supplier cancels → full refund
- Partial delivery → pro-rata refund of the undelivered part
- Each refund happens at most once per order

## Setup

```bash
npm install
cp .env.example .env      # fill in values
npm run db:push           # create tables
npm run db:seed           # create admin + default pricing
npm run dev
```

Sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Open **Admin → Sync services** to import the supplier catalogue, set your FX rate and markup, then disable any services you don't want to sell.

## Deploy (Vercel + Neon)

1. Create a Postgres database on Neon (free tier works) and copy the connection string.
2. Push the repo to GitHub and import it into Vercel. Add every variable from `.env.example`.
3. Run `npm run db:push` and `npm run db:seed` once against the production `DATABASE_URL`.
4. In the Paystack dashboard → Settings → API Keys & Webhooks, set the webhook URL to `https://YOUR-DOMAIN/api/paystack/webhook`.
5. `vercel.json` already schedules `/api/cron/sync` every 5 minutes. Vercel sends `CRON_SECRET` automatically. Note that the Hobby plan only allows daily crons, so use Pro or an external pinger (for example cron-job.org with the `Authorization: Bearer <CRON_SECRET>` header).

## Project map

```
src/
  app/
    page.tsx                 landing
    (auth)/login, register
    dashboard/               customer area
    admin/                   admin console
    actions/                 server actions (auth, user, admin)
    api/paystack/webhook     Paystack events
    api/cron/sync            order status sync
  db/schema.ts               tables
  lib/
    ledger.ts                orders, refunds, funding, sync, pricing
    provider.ts              supplier API v2 client
    paystack.ts              Paystack client + signature check
    auth.ts                  sessions
  components/                UI kit, app shell, tables
```

## Changing the brand

"Lumora" is a placeholder name. Search and replace it, and edit the colors in `src/app/globals.css` (`@theme`). The gold accents are `--color-gold*`.

## Before launch

- Confirm with Paystack that your business category is accepted
- Add Terms of Service and a refund policy page
- Add a WhatsApp support link (footer / dashboard)
- Test 2–3 suppliers with small orders and keep a backup
