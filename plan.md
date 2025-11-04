Here is a full, end-to-end master plan to build the web app first, with a clean path to iOS and Android later, using AI inside VS Code.

Phase 0 • Foundations and repos

Goal: Create the skeleton for a PWA built with one codebase you can later ship as native.

Frontend stack

Expo + React Native + React Native Web + TypeScript

expo-router for routes, react-native-gesture-handler, react-native-reanimated, react-native-skia

expo-av for audio, Mux for streaming HLS

Zustand or Jotai for state, TanStack Query for API

PostHog for analytics and A/B tests

Backend stack

Supabase for Postgres, Auth, Storage, and Edge Functions

Node worker service for media pipelines (FFmpeg, WhisperX)

Cloud tasks or Supabase cron for background jobs

Mux for video/audio hosting and analytics

AI in VS Code

Use your agent to scaffold modules, tests, and typed APIs

Give it narrow tasks with acceptance criteria per file

Lock a formatter and linter early (Prettier, ESLint, TypeScript strict)

Monorepo layout

apps/
reader/ # Expo app (also builds web PWA)
app/ # expo-router routes
components/
screens/
visuals/ # Skia shaders, image FX, loop player
media/ # audio player, caption sync
state/ # Zustand stores
pwa/ # manifest.json, service-worker.ts
packages/
logic/ # chunking, alignment utils, bandit selector
design/ # theme, tokens, typography
api-client/ # typed client generated from supabase types
services/
pipeline/ # Node workers for ingest, FFmpeg, WhisperX, Mux
prompts/ # visual prompt templates and style packs
infra/
supabase/ # migrations, policies, edge functions
mux/ # scripts to create assets and webhooks

Phase 1 • Public domain ingest for the two launch books

Titles: Pride and Prejudice (Gutenberg) and A Christmas Carol (Gutenberg).
Audio: LibriVox recordings for each.

Tasks

Progress checkpoint (2025-11-03):
- [x] Scaffolded Supabase `content` schema (books, chapters, segments, captions, audio assets).
- [x] Added typed Supabase client package for shared access.
- [x] Created ingest CLI skeleton (Gutenberg normalisation + LibriVox metadata, book/chapter upserts).
- [ ] Implement text segmentation with timing metadata.
- [ ] Integrate audio downloads, loudness normalisation, and upload to storage/Mux.
- [ ] Run WhisperX forced alignment and persist captions/segments fully.

Write a CLI that:

Downloads Gutenberg text

Normalizes text (strip headers, fix quotes, join hyphenated line wraps)

Splits into chapters, then into semantic segments of 15 to 60 seconds target length

Pull LibriVox audio files

Normalize to AAC or Opus

Loudness normalize to EBU R128 target

Forced alignment to get {word, startMs, endMs}

Run WhisperX with the audio and book text to produce word-timestamped captions

Export .json and .srt per segment

Store to Supabase

Tables: books, chapters, segments, captions, assets_audio

Create Mux assets for each segment’s audio

Store playback IDs and tracks in assets_audio

Acceptance

Each segment has audio in HLS, captions with word timing, and can play in isolation

Segment timing drift under 150 ms for most words

Handy commands

FFmpeg normalize:

ffmpeg -i input.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 160k output.m4a

Chop audio to segment bounds:

ffmpeg -i chapter.m4a -ss 00:02:15 -to 00:02:55 -c copy seg_012.m4a

Phase 2 • MVP player as a PWA

Goal: Vertical clip viewer with swipe and tap-to-refresh visuals.

UI

Vertical 9:16 frame

Progress rings: clip, chapter, book

Word-level highlight over the text excerpt

Swipe up to move to next segment

Tap once to refresh the visual layer without stopping audio

Playback

expo-av for audio

Captions sync loop that advances highlights by audio.getStatusAsync().positionMillis

Prefetch next segment’s audio URL, captions JSON, and first poster image when current passes 50 percent

Visual layer

Level 1: still image with Ken Burns motion and subtle Skia grain and vignette

Level 2: short loop video background when available

Crossfade visuals in ~150 to 200 ms on tap

Caching for PWA

Workbox service worker

Precache app shell

Cache first poster image and captions for next two segments

Stale-while-revalidate for Mux HLS playlists

Acceptance

Cold open under a few seconds on desktop and mobile browsers

Tap-to-refresh feels instant with audio never hitching

Swipe latency feels native

Phase 3 • Visual generation pipeline

Goal: Generate house visuals per segment, then allow a small crowd pool later.

Prompt writer

Input: segment text, named entities, mood, setting

Output: one primary and one alternate prompt, plus negative prompt

Style packs per title:

Pride and Prejudice: watercolor, parchment, Regency interiors, soft lenses

A Christmas Carol: gaslight London, snow, warm window light, copper and teal palette

Generation ladder

Start with images only (fast, cheap)

Optional image-to-video loops for 20 percent of segments

Store to Supabase Storage, transcode to short HLS loops in Mux

Tables: visual_assets, segment_visuals_map

Acceptance

Every segment has at least two visual candidates at 9:16

Visual refresh selects between them with diversity

Phase 4 • Habit loop and “feel good” layer

Goal: Progress never feels wasted.

Features

Session meter: defaults to 8 to 12 clips, “Add 5 more” button

Streaks with a weekend streak freeze earned by finishing a chapter

Chapter recap card with three ideas and a one-tap save to Quotes

Quotes feed per book that shows light social proof

Daily quests: “finish 2 clips in Chapter 3”, “save 2 quotes”

Weekly gentle league per title once DAU is healthy

Tables

user_progress, streaks, quests, quote_saves, leagues, league_members

Acceptance

Session ends show a clean summary that feels rewarding

Streaks survive normal off-days without guilt

Phase 5 • Analytics, A/B testing, and ranking

Goal: Learn what keeps people moving without dark patterns.

Metrics

Clip retention, hard skip rate, tap-to-refresh count, time to first refresh

Chapter completion rate, session length, D1 and D7 retention

“Time well spent” proxy: sessions that end on chapter finish or planned stop

Experiments

Clip length variants: 20s vs 35s median

Caption density

Visual refresh frequency

Ranking

Dueling bandit to pick which visual to show on tap

Personalize to user style preference and tolerance for motion

Phase 6 • Crowd visuals pool (opt in)

Goal: Save the best user-generated visuals for each segment and reuse them.

Policy

Only in-app generations to avoid third-party IP

Clear UGC redistribution license scoped to your app

Safe prompts only, automated moderation, human review queue

Storage

Save poster, loop, model metadata, hash, embeddings

Rank by lift in retention and lower skip rate

Guardrails

Keep a couple of house styles per title to avoid chaos

Use soft spoiler rules for plot twists

Phase 7 • Ready the path to iOS and Android

Goal: No rewrite.

Keep UI on React Native primitives

Animations with Reanimated and Skia

Media only through expo-av

Files with expo-file-system, on web it maps to OPFS

Notifications module wraps Web Push now, Expo Notifications later

Payments: Stripe on web behind an interface, later use RevenueCat for Apple and Google with the same catalog

Data model sketches (Postgres via Supabase)
create table books (
id uuid primary key default gen_random_uuid(),
slug text unique not null,
title text not null,
author text,
public_domain boolean not null default true
);

create table chapters (
id uuid primary key default gen_random_uuid(),
book_id uuid references books on delete cascade,
index_in_book int not null,
title text
);

create table segments (
id uuid primary key default gen_random_uuid(),
chapter_id uuid references chapters on delete cascade,
index_in_chapter int not null,
start_ms int not null,
end_ms int not null,
text_excerpt text not null
);

create table captions (
id uuid primary key default gen_random_uuid(),
segment_id uuid references segments on delete cascade,
word text,
start_ms int,
end_ms int
);

create table assets_audio (
id uuid primary key default gen_random_uuid(),
segment_id uuid references segments on delete cascade,
mux_asset_id text,
mux_playback_id text,
duration_ms int
);

create table visual_assets (
id uuid primary key default gen_random_uuid(),
segment_id uuid references segments on delete cascade,
kind text check (kind in ('image','loop')),
cdn_url text not null,
poster_url text,
width int,
height int,
model text,
style_tags text[],
phash text,
created_by uuid,
engagement_score float default 0
);

create table user_progress (
user_id uuid,
segment_id uuid,
listened_ms int,
completed boolean default false,
primary key (user_id, segment_id)
);

API outline

GET /books/:slug/chapters → list chapters with progress

GET /segments?chapter_id=...&from=index → next N segments with audio and visuals

POST /progress/segment → update listened_ms and completed

POST /quotes → save a quote at word offsets

POST /events → analytics firehose

Player logic outline
// Prefetch policy
if (segment.progress > 0.5) prefetch(nextSegment);

// Tap to refresh
function onTap() {
visuals.rotateCandidate(); // pick next visual
visuals.crossfade(180); // ms
// audio stays playing
}

// Swipe to next
async function onSwipe() {
await audio.replace(nextSegment.audioUrl);
captions.load(nextSegment.captions);
visuals.preload(nextSegment.visuals[0]);
setCurrentSegment(nextSegment);
}

Prompt templates (starter)
PRIMARY:
"Victorian London street at dusk, light fog, warm lamplight, gentle snowfall, humble shop windows, painterly, soft depth of field, 9:16, no text, no watermark, cohesive palette of copper and teal"

ALTERNATE:
"Close interior, candlelit study, worn wooden desk, old ledger, shadows moving softly, period accurate, cinematic, 9:16, no text"

PRIMARY:
"Country estate parlor, early morning light, Regency era decor, porcelain teacup, silk curtains, watercolor style, soft pastel palette, 9:16, no text"

ALTERNATE:
"Gentle English countryside, hedgerows, distant manor, mist over fields, etching style with light color wash, 9:16, no text"

Service worker strategy

Precache app shell and fonts

Runtime cache:

captions JSON: cache first, background refresh

poster images: stale while revalidate

audio HLS playlists: network first with short cache

Background sync to flush progress on spotty networks

QA checklist

Audio never stutters on tap refresh

Captions highlight at the correct word within 150 ms

Swipe latency stays low on mid-range Android

PWA install works on Chrome desktop and Android

iOS add to home works and resumes audio after user gesture

Offline mode plays next 3 clips if cached

Streak updates once per day per timezone without double counts

Security and legal

Public domain text and LibriVox audio are safe in the United States

Keep narrator and translator credits visible

UGC license stored per user if you later allow crowd visuals

Basic moderation and auto-flagging from day one

Initial backlog for your AI agent

Scaffold monorepo and Expo project with web target on

Supabase init, tables, RLS policies, typed client

Mux integration and webhook handler for asset status

Gutenberg and LibriVox ingest CLI, plus WhisperX alignment

Segmenter with semantic boundaries and target duration

Player screen with audio, captions, Ken Burns visual

Tap-to-refresh visual crossfade

Swipe feed with prefetch buffer

Session meter, progress rings, recap card

Workbox service worker with prefetch of next two segments

Streak store and daily quests

PostHog events and one A/B flag

Definition of done for the web MVP

Both books playable as vertical micro-chapters

Real narration, word-level highlights, smooth swipe, instant visual refresh

Session meter and progress rings working

PWA installable and resilient on flaky networks

Analytics flowing with retention and skip metrics

This plan keeps you shipping fast while building a foundation that feels great to use and ports cleanly to native later.
## Fresh Start Plan (2025-11-03)

### Objective
- Remove all existing application code safely and rebuild the repository from a clean Expo SDK 51 baseline that still respects the workspace tooling (pnpm, monorepo layout, AI workflows) described in earlier requirements.

### Constraints & Assumptions
- Operating in Windows PowerShell with danger-full-access but **no** approval prompts (approval policy: never); every command must succeed in the first sandbox context.
- Use pnpm workspaces; avoid npm/yarn scaffolding unless wrapped via `pnpm dlx`.
- Preserve non-code artifacts that remain useful (e.g., `plan.md`, updated README drafts, licensing, CI configs) unless explicitly reauthored later.
- Expo SDK 51 is the target; align package versions with Expo’s expected ranges to prevent Metro overlay errors.
- Keep Git history; the wipe happens on a new branch/commit so history of the previous build remains retrievable.

### High-Level Workflow
1. Preflight snapshot and guardrails.
2. Inventory and preserve required non-code assets.
3. Remove current source, dependencies, and build outputs.
4. Reinitialize workspace scaffolding (pnpm + workspaces).
5. Scaffold a brand-new Expo app inside `apps/reader`.
6. Reapply required tooling, scripts, and baseline configuration.
7. Smoke-test the clean project and prepare for the next development tasks.

### Detailed Steps (for future execution)

#### 1. Preflight snapshot and guardrails
- Confirm clean Git status: `git status --short`.
- Create a safety tag or branch (e.g., `git branch backup/pre-reset` or `git tag pre-reset-2025-11-03`).
- Note any untracked secrets (`.env*`, service keys) that must be migrated manually; do **not** commit them.

#### 2. Inventory and preserve non-code assets
- Decide which documentation/config should survive the reset (`plan.md`, onboarding notes, license files, CI definitions).
- Copy those artifacts to a `backup/` temp directory (PowerShell: `New-Item backup -ItemType Directory; Copy-Item plan.md backup/`).
- Document external dependencies that will have to be reintroduced (Supabase schemas, Mux scripts, etc.) so follow-up tasks can reimplement them intentionally.

#### 3. Remove existing code and build artefacts
- List directories slated for deletion (likely `apps/`, `packages/`, `services/`, `infra/`, `node_modules`, generated caches like `.expo`, `.cache`).
- Use PowerShell `Remove-Item -Recurse -Force` to delete them, but leave `.git`, `backup/`, and any intentionally preserved files.
- Delete root lockfiles and workspace manifests that will be regenerated (`pnpm-lock.yaml`, `package.json`, `pnpm-workspace.yaml` if present).
- Validate the working tree shows the expected deletions before moving on (`git status`).

#### 4. Reinitialize workspace scaffolding
- Create a minimal root `package.json` with pnpm workspace tooling (`pnpm init -y` then edit scripts/tooling as needed).
- Recreate `pnpm-workspace.yaml` designating `apps/*` (and any future package folders) as workspaces.
- Add baseline dev utilities that should exist globally (lint, formatter) if required by future tasks.

#### 5. Scaffold a new Expo project in `apps/reader`
- Use `pnpm dlx create-expo-app@latest reader --template tabs` (or preferred template) executed from `apps/` with `--yes` to avoid interactive prompts.
- Ensure the generated app targets web + native; verify `app.json`/`app.config.ts` alignment with the new minimal scope.
- Immediately adjust dependencies to the Expo SDK 51 supported versions (check Expo release notes, e.g., `expo install` or align manual versions in `package.json`).
- Reinstall workspace dependencies: `pnpm install` from repo root.

#### 6. Reapply tooling, scripts, and baseline configuration
- Restore or rewrite workspace scripts such as `dev`, `build`, PWA prep tasks, ensuring they point to the new app structure.
- Bring back required configs (TypeScript, ESLint, Prettier, Babel) by recreating minimal versions consistent with Expo defaults or prior conventions.
- Reintroduce PWA assets intentionally (manifest, service worker, favicon) once the base app runs; avoid copying over legacy files blindly.
- Update documentation (README, plan) to describe the new setup and any differences from the previous architecture.

#### 7. Smoke test and finalize
- Run `pnpm --filter reader dev -- --web --clear` (or equivalent) to confirm the clean project builds without Metro errors.
- If web/PWA is critical, validate manifest and favicon endpoints again.
- Stage and commit the reset (`git add -A`, `git commit -m "Reset repo with fresh Expo scaffold"`).
- Remove the `backup/` directory or archive it outside the repo once satisfied.
- Outline follow-up tickets (e.g., rebuild ingest pipeline, recreate Supabase schema) referencing this plan for context.

---
