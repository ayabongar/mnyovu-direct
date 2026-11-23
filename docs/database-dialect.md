# Database dialect decision

## Current prototype/runtime

The managed Webdev starter currently uses MySQL: `drizzle-orm/mysql2`, `mysqlTable`, and the checked-in migration `drizzle/0001_mnyovu_direct.sql`. This is the authoritative schema for the current demo handoff. The demo browser flow does not write to it; `DATABASE_URL` is only needed when exercising the future server-backed layer.

## If production uses Supabase

Do not point the current MySQL schema at Supabase and do not describe it as PostgreSQL. Create a reviewed PostgreSQL migration first, changing the Drizzle imports to `drizzle-orm/pg-core`, replacing MySQL enums with PostgreSQL enums or checked text values, and adapting timestamp/default syntax. Re-run the migration against a disposable Supabase project, then enable Row Level Security policies for staff, riders, and capability-token status reads before connecting the UI.

The production order transaction must still enforce the same invariants in either dialect:

- load current available menu rows and calculate integer-cent totals on the server;
- insert immutable order-item snapshots and a separate payment row;
- claim `idempotencyKey` under a unique constraint;
- lock/check the order before a state transition and append `order_events` in the same transaction;
- allow only one assignment row per order (`delivery_assignments.orderId` is unique in the current MySQL proposal), with reassignment implemented as a controlled update rather than a second insert;
- keep collection orders out of the assignment table entirely.

The choice between managed MySQL, Supabase Postgres, or another host remains an owner decision. Compare backups, region/data residency, connection pooling, RLS ergonomics, webhook reliability, support, and account ownership before launch.
