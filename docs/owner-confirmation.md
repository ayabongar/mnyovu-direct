# Mnyovu owner confirmation list

The prototype intentionally avoids silently inventing business facts. Before production, confirm:

- Final business name spelling, logo, brand colors, photography usage rights, and customer-facing contact details.
- Approved menu categories, item names, descriptions, dietary/allergen metadata, prices, availability rules, and portion notes.
- Weekly operating hours, holidays, cutoff policy, and whether collection and delivery share the same hours.
- Johannesburg Central service boundary: approved suburb/postcode list, polygon, or maintained coverage list.
- Delivery fee rules, minimum order value, free-delivery rules, and whether fees vary by area.
- Delivery promise/ETA language, based on measured prep and rider capacity rather than an invented promise.
- Payment gateway, merchant account owner, settlement account, refunds, chargebacks, and webhook ownership.
- EFT reference format, verification responsibility, cleared-funds process, and what happens when proof is submitted but funds are not cleared.
- Cash collection/reconciliation process and staff override policy.
- Named staff/rider accounts, least-privilege roles, MFA, offboarding, and who can assign riders.
- Support contact, operating support hours, incident escalation, and maintenance ownership/cost.
- POPIA operator/responsible-party roles, privacy notice, retention period, access/correction/deletion process, and breach response.
- Backup owner, recovery objective, monitoring, deployment owner, and GitHub repository ownership.

## Current prototype assumptions

- Sample service area is displayed as “Johannesburg Central” only; no precise boundary is inferred from the address.
- Sample menu items, prices, customer identity, fee, and payment outcome are fictional.
- The displayed card result is simulated and does not collect or transmit real card data.
- Google Maps directions open as a link only; there is no live tracking.
- The sample reference is a demo identifier and not an order in a production database.
