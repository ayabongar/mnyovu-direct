# Mnyovu Direct — implementation & design plan

## Scope

Build a polished, mobile-first sales prototype for Mnyovu's Kitchen. The prototype demonstrates three connected experiences using fictional data: a direct customer ordering flow, a kitchen order board, and a two-rider dispatch workflow. It is explicitly a proposal/demo, not a live ordering service.

The application will use React + TypeScript on the frontend, the initialized Express/tRPC/Drizzle starter for future server-backed behavior, and a portable MySQL-compatible schema proposal that can be adapted to PostgreSQL/Supabase if that is the selected production platform.

## Implementation approach

- Keep a single responsive application with route-level views: `/` customer, `/status` order status, `/kitchen` kitchen/admin, and `/rider` rider.
- Use an in-memory demo state provider for the sales walkthrough so the entire story works instantly without requiring real accounts, payment providers, or production data.
- Keep production boundaries explicit in the source: integer-cent monetary examples, immutable order snapshots, separate order/payment state, role-oriented routes, a server validation checklist, audit events, and a migration/schema proposal.
- Use the generated food hero asset from managed storage and keep all other visual treatment lightweight so mobile performance remains credible.
- Make the theme editable through CSS custom properties and use accessible, labeled form controls and clear status messaging.

## Design direction

### Three style options

- **Editorial supper-club:** warm charcoal, cream, burnt orange, and generous magazine-like spacing (**0.68**).
- **Street-food ledger:** dark utility surfaces, receipt typography, and high-contrast orange highlights (**0.18**).
- **Sunlit family table:** lighter terracotta, paper textures, and softer rounded cards (**0.14**).

### Chosen movement

**Editorial supper-club meets modern operations console.** The customer side feels like a confident food editorial; the kitchen and rider screens translate the same brand into calm, practical operational surfaces.

### Core principles

1. **Warm clarity:** make the food feel inviting while making every next action obvious.
2. **Operational honesty:** demo states, sample menu content, and simulated payments are impossible to mistake for production.
3. **One connected story:** customer, kitchen, and rider views share the same order language and state progression.
4. **Built for the hand:** touch targets, sticky basket actions, concise labels, and mobile-first layouts.

### Color philosophy

Deep charcoal anchors trust and keeps the food photography rich. Warm cream creates a tactile paper-like reading surface. Burnt orange is the ownable action color: it signals appetite, movement, and the next operational step. Muted gold is reserved for highlights and verified progress rather than decoration.

### Layout paradigm

Use an editorial split: offset content blocks, a wide hero with text-safe negative space, and a sidecar basket rather than a centered card grid. Operational screens use a rail-and-board structure with the active order detail always close to its status column.

### Signature elements

- A compact **MD** monogram mark built from an orange tile and cream counterform.
- Uppercase micro-labels with a burnt-orange rule, used for demo markers and state labels.
- A “service promise” pill that pairs a pin icon with the provisional Johannesburg Central boundary.

### Interaction and animation

Use short ease-out transitions for tabs, cards, and status changes. Basket additions should lift the basket count and briefly highlight the basket panel. Status progression should feel like a deliberate handoff, not a dashboard refresh. Avoid decorative motion that competes with order actions or harms reduced-motion users.

### Typography system

Use **DM Sans** for application UI and **Cormorant Garamond** for the food-led display headline. Display headlines are large and compact; UI labels are 11–12px uppercase with letter spacing; body copy stays at 15–16px with high contrast.

### Brand essence

**Mnyovu Direct is Mnyovu's own digital ordering channel for hungry Johannesburg Central customers—direct, warm, and operationally grounded.** Personality: generous, grounded, capable.

### Brand voice

Headlines sound appetising and sure-footed; CTAs sound like a helpful host, not a SaaS product.

- “Good food, direct to your table.”
- “Send this one to the kitchen.”

### Wordmark & logo

The wordmark pairs a compact orange MD tile with the name “Mnyovu Direct” in a high-contrast serif/sans combination. The mark is intentionally simple so a final owner-approved logo can replace it without changing the layout system.

### Signature brand color

**Ember Orange `#E86F35`** — a warm, ownable accent that connects fire, food, and movement.

## Project structure

- `client/src/App.tsx` — app shell, demo state provider, route registry, and role navigation.
- `client/src/pages/Home.tsx` — customer, status, kitchen, and rider demo views.
- `client/src/index.css` — theme tokens, responsive layout, component styles, and motion rules.
- `client/public/manus-routes.json` — route manifest for the managed preview/publisher.
- `drizzle/schema.ts` — portable application schema proposal including order snapshots, payment states, riders, assignments, and audit events.
- `drizzle/0001_mnyovu_direct.sql` — checked-in migration proposal for the production MVP.
- `README.md` — handoff, local setup, deployment notes, limitations, and owner questions.
- `docs/test-plan.md` — validation plan for the prototype-to-MVP handoff.
- `docs/owner-confirmation.md` — explicit open questions and assumptions requiring Mnyovu approval.

## Hosting and data posture

The prototype can run on the initialized managed Webdev environment for demonstration. The production recommendation remains a GitHub-owned repository with a separately selected frontend host (Cloudflare Pages or equivalent), managed PostgreSQL/Supabase or another reviewed database, and a South African payment provider after merchant onboarding. No live gateway, customer account system, WhatsApp integration, or real customer data is connected in this deliverable.
