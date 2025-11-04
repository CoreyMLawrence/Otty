# Otty Monorepo (Fresh Start - 2025-11-03)

This repo now hosts the clean Expo SDK 51 baseline plus the initial ingestion scaffolding outlined in the Fresh Start Plan.

## What’s Included
- **Expo reader app** in `apps/reader` with Expo Router and strict TypeScript.
- **Supabase schema** migrations (`infra/supabase`) covering books, chapters, segments, captions, and audio assets (all under the `content` schema).
- **Shared API client** (`packages/api-client`) exposing typed Supabase helpers.
- **Ingest pipeline CLI** (`services/pipeline`) with Gutenberg download + LibriVox metadata fetch modules.

## Prerequisites
- Node.js 20+
- pnpm 10+
- Supabase CLI (`npm install -g supabase`)
- Optional: Expo Go / device simulators, ffmpeg (needed once audio normalisation lands)

## Core Scripts
All commands run from the repo root.

```sh
pnpm install          # install dependencies
pnpm dev              # Expo development server
pnpm dev -- --web --clear  # cold-start Expo web
pnpm lint             # lint reader app
pnpm lint:fix
pnpm typecheck        # typecheck api-client, pipeline, reader
pnpm format
pnpm format:write
pnpm --filter @otty/pipeline dev    # run pipeline CLI in watch mode
pnpm --filter @otty/pipeline build  # bundle the CLI with tsup
```

## Supabase Workflow
1. Export `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or place them in an `.env` file sourced before running pipelines).
2. Apply migrations:
   ```sh
   supabase db push --file infra/supabase/migrations/0001_create_content_schema.sql
   ```
3. Whenever the schema changes, rebuild the generated types:
   ```sh
   pnpm --filter @otty/api-client run generate
   ```

## Ingest CLI (Phase 1 Scaffold)
The CLI currently focuses on text normalisation and metadata fetching; audio processing, segmentation, and caption uploads are upcoming.

```sh
# list supported ingest catalog entries
pnpm --filter @otty/pipeline dev -- catalog

# dry-run ingest (downloads Gutenberg + LibriVox data, skips Supabase writes)
pnpm --filter @otty/pipeline dev -- ingest --book pride --dry-run

# full ingest (requires Supabase service credentials)
pnpm --filter @otty/pipeline dev -- ingest --book carol
```

Modules in play:
- `downloadGutenbergBook` – fetches plain text, strips license boilerplate, drafts naive chapters.
- `fetchLibriVoxAudio` – loads LibriVox JSON feed for per-section metadata.
- Supabase persistence currently upserts book + chapter skeletons; segment/audio persistence is stubbed for the next increment.

## Workspace Layout
- `apps/reader/` – Expo Router tabs template.
- `packages/api-client/` – Supabase typed client + generator script.
- `services/pipeline/` – ingestion CLI code.
- `infra/supabase/` – SQL migrations and schema documentation.
- `plan.md` – source of truth for sequencing.

See `plan.md` for the remaining backlog (Mux, forced alignment, segmentation heuristics, service worker, analytics, etc.).
