# AGENTS.md — oclifcli

## Architecture
- TypeScript ESM (`NodeNext`) + oclif v4+ (`@oclif/core`, `@oclif/plugin-help`).
- Thin Entry + Command-Based Hybrid:
  - `bin/run.js` / `bin/dev.js`: oclif entry points (`execute({ dir: import.meta.url })`).
  - `src/commands/`: oclif `Command` classes extending `BaseCommand`; parse args/flags and delegate to `src/services/`.
  - `src/services/`: Pure business logic & Zod validation. NEVER call `process.exit()` inside `services/`.
  - `src/lib/`: Shared utilities (`BaseCommand`, `Printer`, `prompt`, `fs`, `config-loader`).
  - `src/config/env.ts`: Zod-validated env/config with precedence: CLI flags > OS env / `.env` > `.oclifclirc.json` / `config.json` > defaults.

## Conventions
- Use relative `.js` specifiers in `src/` imports for `NodeNext` compatibility.
- Global flags on all commands: `--json`, `--yes`, `--no-input`, `--verbose`, `--quiet`, `--config`.
- `stdout` is reserved for primary data/JSON; `stderr` is for diagnostics, warnings, and errors.
- Respect `NO_COLOR=1`; invalid flags/args/validation errors must exit with code `2`; `SIGINT` exits with `130`.
- Commit messages must follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).

## Verification Gates
- Run before committing or completing work:
  1. `npm run type-check`
  2. `npm run lint`
  3. `npm run build`
  4. `npm test`
