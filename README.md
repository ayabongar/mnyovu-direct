# Mnyovu Direct

A polished, responsive proposal prototype for Mnyovu's Kitchen. It demonstrates a direct customer ordering channel, kitchen order management, and a two-rider delivery workflow using fictional sample data.

> **Important:** this is a sales/demo prototype. It is not connected to Mnyovu's real menu, banking, payment gateway, WhatsApp account, staff accounts, rider devices, or live customer data. Every menu item, order, payment, customer detail, fee, and total shown in the walkthrough is marked as sample, demo, or simulated.

## What is included

- Customer flow: menu → basket → delivery/collection checkout → simulated payment → demo confirmation → status tracking.
- Kitchen flow: new order → accept → preparing → ready → assign Rider 1 or Rider 2 → daily summary.
- Rider flow: assigned job → directions → collected → delivered.
- Editable theme tokens in `client/src/index.css`.
- Portable database schema proposal in `drizzle/schema.ts` and migration draft in `drizzle/0001_mnyovu_direct.sql`.
- Owner questions in `docs/owner-confirmation.md` and a production-oriented test plan in `docs/test-plan.md`.

## Local setup

Requirements: Node.js 20+, pnpm 10.18+, and a MySQL-compatible database only if you want to exercise the future server-backed layer.

```bash
pnpm install
pnpm dev
```

The managed starter uses port 3000 by default. The demo experience itself runs from in-memory state so it is safe to show without production credentials.

Useful commands:

```bash
pnpm check       # TypeScript diagnostics
pnpm test        # Vitest suite from the starter and future app tests
pnpm build       # Vite frontend + bundled Express server
pnpm db:migrate  # Apply checked-in migrations when DATABASE_URL is configured
```

## Environment variables

Copy `.env.example` to `.env` for a production-style integration. Never put service-role keys, payment secrets, or database admin credentials in browser code.

## Production recommendation

Keep the source in GitHub. A reviewed production MVP could use Cloudflare Pages or another static frontend host, a managed PostgreSQL/Supabase database with row-level security, staff/rider authentication, server-side order creation and transition validation, and a South African card gateway such as Yoco after merchant onboarding and webhook testing. The final choice should be based on fees, settlement, support, webhook reliability, data residency, backups, and who owns the accounts.

## Security and data boundaries

- Store monetary values as integer cents and calculate totals on the server.
- Snapshot product name and price on each order item.
- Keep payment state separate from fulfilment state.
- Treat EFT as unverified until staff confirms cleared funds.
- Mark card payment as paid only after a verified provider webhook.
- Never store raw card numbers, CVV, or authentication data.
- Enforce staff/rider permissions server-side and via database policies, not only by hiding buttons.
- Audit payment overrides, cancellations, manual price changes, and rider reassignment.
- Define a POPIA privacy notice, retention period, deletion process, and incident response before launch.

## Known limitations in this proposal

The current prototype intentionally uses local demo state. It does not implement real authentication, production database writes, provider webhooks, live SMS/WhatsApp notifications, precise service-area geometry, real delivery fees/ETAs, or account-based customer history. Those require Mnyovu's written approval and the open business decisions in `docs/owner-confirmation.md`.
