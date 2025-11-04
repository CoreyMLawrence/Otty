# Supabase Schema

This directory contains SQL migrations that recreate the minimal database footprint described in the Fresh Start Plan. Apply the migrations with the Supabase CLI:

```sh
supabase db push --file infra/supabase/migrations/0001_create_content_schema.sql
```

Tables are namespaced under the `content` schema to keep book/segment data isolated from future product modules.

- `content.books` – metadata for each title.
- `content.chapters` – positional chapters per book.
- `content.segments` – time-aligned segments referencing audio assets.
- `content.captions` – token-level timing produced by WhisperX.
- `content.assets_audio` – backing audio asset metadata (Mux + local storage).
- `content.assets_text` – auxiliary JSON payloads per segment (e.g., raw caption exports).

All tables ship with RLS enabled and a service-role policy so API clients can authenticate with Supabase service keys while the public API remains locked down until front-end policies are defined.
