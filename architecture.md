# Mnyovu Direct architecture

## Current demo architecture

The project uses a React 19 + TypeScript + Vite client served by the managed Express/tRPC starter. The proposal UI is a responsive editorial dashboard with customer, kitchen, rider, and status routes. A dependency-light static page at `client/public/whatsapp-demo.html` provides the WhatsApp-style owner walkthrough without requiring provider credentials.

The browser demo state is stored under `mnyovu-demo-state` in localStorage and synchronised across tabs with storage events. Both website and WhatsApp demo use the same fictional order shape, including fulfilment, payment state, order status, rider assignment, and optional `channel`. This is deliberately not an authorization or persistence layer.

## Production boundary

`server/orderValidation.ts`, the Drizzle/MySQL schema, and the tRPC skeleton document the future server-side boundary: integer-cent money, menu snapshots, idempotency, valid state transitions, payment/fulfilment separation, and a unique delivery assignment per order. The WhatsApp Cloud API adapter is an optional, unmounted foundation for signature verification, challenge handling, inbound parsing, deduplication boundary, and official outbound requests. Live onboarding must add a shared transactional order service, durable inbound/outbox storage, retries, approved templates and opt-in/conversation-window checks, authentication, POPIA/privacy controls, and secure owner-managed secrets.

## Managed runtime

The managed Webdev `web` command runs `pnpm dev` on port 3000. `/api/health` is the unauthenticated readiness endpoint and `client/public/manus-routes.json` lists the revisitable customer, status, WhatsApp, kitchen, and rider views.
