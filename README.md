# Otty Monorepo (Fresh Start – 2025-11-03)

This repository has been reset to a minimal Expo SDK 51 workspace that keeps future multi-app plans intact. The goal is to provide a clean foundation for rebuilding the reader experience while preserving the AI-assisted workflow documented in `plan.md`.

## What’s Included
- **pnpm workspace** with root-level tooling (TypeScript project references, ESLint, Prettier).
- **`apps/reader`**: Expo Router project (SDK 51) configured for native and web targets.
- **Baseline scripts** for linting, type-checking, formatting, and running Expo in dev mode.

## Prerequisites
- Node.js 20+
- pnpm 10+
- Optional: Expo Go or iOS/Android simulators for native testing.

## Getting Started
1. Install dependencies:
   ```sh
   pnpm install
   ```
2. Start the reader app (native or web):
   ```sh
   pnpm dev
   # or explicitly run the web build
   pnpm dev:web
   ```
3. Run quality checks:
   ```sh
   pnpm lint       # surfaces warnings from the Expo template
   pnpm lint:fix   # lint with automatic fixes where possible
   pnpm typecheck  # strict TypeScript project references
   pnpm format     # verify Prettier formatting
   pnpm format:write
   ```

Pass `-- --web --clear` to `pnpm dev` when you need a cold web start:
```sh
pnpm dev -- --web --clear
```

## Workspace Layout
- `apps/reader/` – Expo Router app scaffold (tabs template) aligned to Expo SDK 51.
- `packages/`, `services/`, `infra/` – reserved for future shared modules, pipelines, and infrastructure per the Fresh Start plan.
- `plan.md` – master playbook; keep it authoritative for upcoming tasks.
- `backup/` – temporary copies of preserved documentation.

## Tooling Notes
- `tsconfig.base.json` extends Expo’s base config and is referenced by workspace packages.
- `.eslintrc.cjs` centralizes lint rules; warnings from template components are left as-is to keep the scaffold untouched.
- `prettier.config.cjs` standardizes formatting; `.prettierignore` keeps generated artifacts out of scope.

## Next Steps
- Reintroduce domain-specific packages (Supabase schema, ingest CLI, etc.) following `plan.md`.
- Flesh out Expo Router routes under `apps/reader/app`.
- Restore CI/CD, service workers, and media pipelines once the base app is verified.

Refer to **Fresh Start Plan (2025-11-03)** in `plan.md` for the sequenced backlog beyond this scaffold.
