# Mnyovu Direct requirements

## Proposal scope

Mnyovu Direct is a polished, testable sales/demo prototype for a direct food-ordering channel. All products, prices, addresses, customer details, payments, riders, and operational events are fictional and visibly marked as sample, demo, or simulated.

## Connected demo journeys

- Website customers browse a sample menu, build a basket, choose delivery or collection, complete a simulated payment step, and follow one order through status tracking.
- A standalone WhatsApp-style walkthrough provides the same sample ordering story as a second channel. It creates a single local ticket tagged `channel: whatsapp` and shares the demo state with the website on the same origin.
- Kitchen staff can accept or reject with a reason, move orders through preparation, verify EFT/cash demo payment states, toggle accepting orders and menu availability, complete collection, or assign one of two riders.
- Riders see only their selected assigned sample job and can move delivery through collection to delivery.
- Delivery outside the sample service area offers a collection fallback. Collection does not create a rider assignment.

## Boundaries

The prototype must not imply live WhatsApp, payment, banking, staff authentication, rider devices, real Mnyovu menu data, or production persistence. The production path is documented separately and requires owner-controlled accounts, signed webhooks, deduplication, transaction-backed creation, outbox/retries, approved messaging rules, authentication, and POPIA/privacy controls.
