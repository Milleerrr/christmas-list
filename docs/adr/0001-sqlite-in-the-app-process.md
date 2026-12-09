# SQLite in the app process

The app is one small Nuxt service for a family-sized group. Data lives in a single SQLite file, accessed through Drizzle, on a Railway volume, with one replica and volume backups. Postgres was the earlier plan and would have been a second service this app does not need. A later move to Postgres is a migration we do on purpose. The schema stays boring — text ids, integer timestamps, integer booleans — so the rows can be copied. The codebase keeps a single SQLite dialect until that migration.

## Considered options

- Postgres as its own Railway service. Rejected for v1 because the data will stay small and a second service is overhead.
- A hosted SQLite service such as Turso. Rejected because it is still a separate service.

## Consequences

A deploy stops the old process before the new one starts, so there is a short gap and never two writers on the file. The app cannot scale past one replica without leaving SQLite. Backups are volume snapshots, which are crash-consistent, not a logical dump.
