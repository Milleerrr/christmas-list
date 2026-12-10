## Agent skills

### Issue tracker

Issues and specs live as GitHub issues on `Milleerrr/christmas-list`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default roles: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Environment variables

Write code as if every environment variable is already set. `server/env.ts` is the only place that reads `process.env`: declare each variable in its Zod schema and read it with `env().NAME`, inside Nuxt and in plain Node scripts alike. Never add a fallback value (`?? 'default'`, `.default(...)`, `|| ...`): a missing setting must fail loudly, not run silently against a default. The server validates the whole environment at boot (`server/plugins/env.ts`) and refuses to start if anything is wrong. Keep server values out of `runtimeConfig`, whose values are fixed at build time. Add each new variable to `.env.example`.
