# Mnyovu Direct test plan

## Order validation

- Reject empty baskets, unavailable products, inactive products, zero/negative quantities, and quantities above configured limits.
- Recalculate prices, delivery fee, subtotal, and total on the server from current menu data.
- Confirm delivery orders fail outside the configured Johannesburg Central boundary and collection orders do not require a rider.
- Confirm collection orders follow `READY_FOR_COLLECTION` → `COMPLETED` and never create an assignment.
- Confirm order items retain product name and price snapshots after a menu edit.
- Submit the same idempotency key twice and verify only one order is created.
- Confirm the server procedure refuses to persist until the transaction-backed adapter is wired, rather than treating browser localStorage as authoritative.

## Payment states

- Cash remains due until staff records receipt.
- EFT proof/reference never changes status to PAID without staff verification.
- Card becomes PAID only from a verified, signature-checked provider webhook.
- Duplicate or replayed webhook events are idempotent.
- Raw card details are never present in logs, database rows, or browser payloads.

## Permissions

- Guests can only read published menu data and access their own order via an expiring capability token.
- Kitchen staff can process orders but cannot change high-risk financial settings unless granted.
- Riders see only their active assigned jobs and cannot browse the whole order board.
- Unassigned riders cannot mutate another rider's delivery.
- Confirm the database unique constraint/transactional check prevents two assignment rows for one order.
- Admin, payment override, cancellation, and reassignment actions create audit events.

## State transitions

- NEW → ACCEPTED or REJECTED.
- ACCEPTED → PREPARING or authorised CANCELLED.
- PREPARING → READY or authorised CANCELLED with reason.
- READY delivery → ASSIGNED; collection → READY_FOR_COLLECTION.
- ASSIGNED → COLLECTED → DELIVERED or DELIVERY_FAILED with reason.
- Reject invalid jumps such as NEW → DELIVERED.
- Reject NEW orders with a missing rejection reason and require reasons for delivery failures/cancellations.

## Responsive and accessibility checks

- Run the customer journey at 360px, 390px, 768px, and 1280px widths.
- Confirm keyboard access to tabs, basket quantity controls, radio groups, form fields, and action buttons.
- Confirm labels, helper/error text, focus styles, contrast, and reduced-motion behavior.
- Confirm loading, empty, unavailable, failure, and success states are understandable without color alone.

## WhatsApp owner walkthrough and shared state

- Open `/whatsapp-demo.html` without credentials and confirm the demo is explicitly labelled fictional/local/simulated.
- Start a guided WhatsApp-style conversation, choose sample items, choose delivery or collection, and confirm exactly one ticket with `channel: whatsapp` is created.
- Confirm the WhatsApp ticket appears in the kitchen queue with its channel label and can follow the same accept → prepare → ready → rider/collection path as a website ticket.
- Confirm website and WhatsApp demo views share the `mnyovu-demo-state` localStorage key on the same origin, while reset clears the sample ticket and chat.
- Confirm delivery, collection, payment-gate, rejection-reason, rider-isolation, accepting-orders, menu-availability, duplicate-guard, and out-of-area checks remain enforced in the walkthrough.
- Confirm the integration setup creates only an owner-entered `wa.me` test draft and does not claim to send, receive, or persist live WhatsApp messages.

## Final integrated validation record

- `pnpm check` — passed.
- `pnpm build` — passed; Vite frontend and bundled Express server generated.
- `pnpm test` — passed; 2 files / 6 tests.
- `node --test tests/whatsapp-cloud-api.test.mjs` — passed; 2 tests.
- `node tests/whatsapp-demo.test.cjs` — passed; rendered flow and guard assertions.
- Managed preview HTTP checks — passed for `/api/health`, `/manus-routes.json`, and `/whatsapp-demo.html`.
