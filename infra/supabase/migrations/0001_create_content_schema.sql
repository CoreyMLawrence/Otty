-- 20251103_initial_schema

create extension if not exists "pgcrypto";

create schema if not exists content;

create table if not exists content.books (
    id uuid primary key default gen_random_uuid(),
    slug text generated always as (regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g')) stored,
    title text not null,
    author text not null,
    description text,
    language text default 'en',
    source_url text,
    cover_image_url text,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists books_slug_key on content.books(slug);

create table if not exists content.chapters (
    id uuid primary key default gen_random_uuid(),
    book_id uuid not null references content.books(id) on delete cascade,
    position integer not null,
    title text,
    summary text,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique(book_id, position)
);

create type enum_audio_origin as enum ('local', 'supabase', 'mux');

create table if not exists content.assets_audio (
    id uuid primary key default gen_random_uuid(),
    origin enum_audio_origin not null default 'local',
    storage_path text,
    mux_asset_id text,
    mux_playback_id text,
    mux_stream_status text,
    duration_ms integer,
    codec text,
    loudness_lufs numeric,
    waveform jsonb,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists content.segments (
    id uuid primary key default gen_random_uuid(),
    chapter_id uuid not null references content.chapters(id) on delete cascade,
    position integer not null,
    start_ms integer not null,
    end_ms integer not null,
    duration_ms integer generated always as (end_ms - start_ms) stored,
    text text not null,
    word_count integer,
    summary text,
    audio_asset_id uuid references content.assets_audio(id) on delete set null,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique(chapter_id, position)
);

create table if not exists content.captions (
    id bigserial primary key,
    segment_id uuid not null references content.segments(id) on delete cascade,
    word_index integer not null,
    token text not null,
    start_ms integer not null,
    end_ms integer not null,
    confidence numeric,
    created_at timestamptz not null default timezone('utc', now()),
    unique(segment_id, word_index)
);

create index if not exists captions_segment_idx on content.captions(segment_id);

create table if not exists content.assets_text (
    id uuid primary key default gen_random_uuid(),
    segment_id uuid references content.segments(id) on delete cascade,
    kind text not null,
    payload jsonb not null,
    created_at timestamptz not null default timezone('utc', now())
);

alter table content.books enable row level security;
alter table content.chapters enable row level security;
alter table content.segments enable row level security;
alter table content.captions enable row level security;
alter table content.assets_audio enable row level security;
alter table content.assets_text enable row level security;

create policy "service_role_full_access" on content.books for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service_role_full_access" on content.chapters for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service_role_full_access" on content.segments for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service_role_full_access" on content.captions for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service_role_full_access" on content.assets_audio for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service_role_full_access" on content.assets_text for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
