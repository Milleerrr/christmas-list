# Christmas lists

A private place for people to write what they want for Christmas, and for everyone else to coordinate buying it without spoiling the surprise. See `docs/specs/spec.md` and `GLOSSARY.md`.

## Setup

```bash
pnpm install
cp .env.example .env   # required; there are no defaults
pnpm db:migrate        # creates .data/christmas-list.sqlite with WAL mode on
pnpm dev               # http://localhost:3000
```

## Database

One SQLite file through Drizzle (see `docs/adr/0001-sqlite-in-the-app-process.md`). `DATABASE_URL` is the file path and is required (`.env.example` uses `.data/christmas-list.sqlite`).

- `pnpm db:generate` generates a migration from `server/db/schema.ts` into `server/db/migrations`.
- `pnpm db:migrate` applies pending migrations and enables WAL mode.

## Checks

```bash
pnpm lint        # ESLint, zero warnings
pnpm knip        # unused files, exports, and dependencies
pnpm typecheck
pnpm test   # lists module tests, each against a fresh SQLite file
```

The pre-commit hook (Husky) runs `pnpm knip` and ESLint on staged files.
