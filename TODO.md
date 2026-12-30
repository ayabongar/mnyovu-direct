# Mnyovu Direct — delivery outcomes

## 1. Sales prototype journey

- Customer can browse a fixed sample menu without logging in.
- Customer can add, remove, and change quantities in a basket.
- Customer can select delivery or collection.
- Delivery checkout collects fictional name, mobile, address, area/suburb, landmark, and optional instructions.
- Demo checkout shows a simulated payment choice and generates a unique-looking demo reference.
- Collection orders move through `READY_FOR_COLLECTION` and then `COMPLETED` without rider assignment.
- Delivery checkout blocks `Outside sample area` and offers a one-click switch to Collection.
- Demo state persists across refreshes and synchronizes across open tabs using localStorage/storage events.
- Customer can open a secure-looking demo status page and see the order move through fulfilment states.
- All prototype orders, payments, menu items, customer details, and totals are visibly marked DEMO / SIMULATED.

## 2. Kitchen workflow

- Kitchen view shows New, Accepted, Preparing, Ready, Assigned, and completed/exception states.
- Kitchen staff can accept the demo order and move it through valid preparation states.
- Kitchen can assign a Ready delivery order to Rider 1 or Rider 2.
- Kitchen can reject a NEW order with a required reason, verify cleared EFT, mark cash received, pause accepting orders, and toggle sample menu availability.
- Kitchen view shows payment state separately from fulfilment state and surfaces the simulated nature of payment.
- Dashboard shows basic daily order, value, status, and payment summary for the demo order.

## 3. Rider workflow

- Rider view shows only the demo job assigned to the selected rider.
- Rider 1/Rider 2 switching does not expose the other rider's job.
- Rider can see fulfilment details, tap-to-call, and open external Google Maps directions.
- Rider can update the job from Assigned to Collected to Delivered.
- Delivery-failed is represented as a reasoned exception path in the prototype copy and documented for production enforcement.

## 4. Design and responsive quality

- Customer, kitchen, and rider layouts work on mobile, tablet, and desktop widths.
- Theme colors are editable tokens: deep charcoal, warm cream, burnt orange, and muted gold.
- Hero art is used for the customer landing page with text-safe composition.
- Accessible labels, readable contrast, clear error/helper copy, empty states, and touch-friendly controls are present.

## 5. Production handoff artifacts

- Database schema proposal includes business settings, categories, products, orders, immutable item snapshots, payment states, riders, assignments, delivery areas, and audit events.
- Migration proposal and demo seed notes are checked in.
- README documents local setup, environment variables, deployment posture, security boundaries, and known limitations.
- Test plan covers order validation, duplicate submissions, permissions, payment state rules, transitions, audit trail, and mobile responsiveness.
- Production guardrails include server-side validation/tRPC skeletons and a unique database assignment constraint; persistence transactions remain an open implementation item.
- Owner confirmation list calls out menu, hours, delivery boundary, fees, gateway, EFT process, POPIA roles, support ownership, and logo/brand approval.

## 6. WhatsApp channel (demo complete; production not enabled)

- Standalone owner walkthrough at `/whatsapp-demo.html` guides a fictional WhatsApp-style order into the shared kitchen queue.
- WhatsApp tickets carry a visible channel label and share the same local demo state as the website flow on the same hosted origin.
- The walkthrough includes local simulated customer updates, collection/delivery paths, rider isolation, reset, and owner-entered click-to-chat test-draft setup.
- The optional Cloud API adapter is tested but not mounted; no Meta app, business number, webhook, API key, automatic outbound message, or production persistence is configured.
- Production onboarding still requires the documented server-side order service, signed webhook validation, deduplication, transactional creation, outbox/retries, approved templates/opt-in, authentication, POPIA/privacy controls, and owner-controlled credentials.
