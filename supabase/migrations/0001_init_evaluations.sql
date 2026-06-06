-- ─────────────────────────────────────────────────────────────
-- resumen.ai — initial schema
-- Stores resume evaluation results to power shareable links.
-- Designed so user accounts can be attached later without data migration.
-- ─────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

create table if not exists public.evaluations (
  id            uuid primary key default gen_random_uuid(),
  -- Public, URL-safe slug used in shareable links (/r/<share_slug>).
  share_slug    text not null unique,
  file_name     text,
  locale        text not null default 'en' check (locale in ('en', 'es')),
  overall_score integer not null check (overall_score between 0 and 100),
  -- Full AI-generated EvaluationResult payload.
  result        jsonb not null,
  status        text not null default 'completed'
                  check (status in (
                    'uploading', 'extracting', 'analyzing',
                    'generating', 'completed', 'failed'
                  )),
  -- Nullable today (anonymous MVP); links to auth.users once accounts exist.
  user_id       uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now()
);

create index if not exists evaluations_user_id_idx on public.evaluations (user_id);
create index if not exists evaluations_created_at_idx on public.evaluations (created_at desc);

-- ─────────────────────────────────────────────────────────────
-- Row Level Security
-- MVP policy: anyone can read a result by its share slug (public links),
-- and only the trusted service role writes rows (via the evaluate API).
-- When auth lands, add owner-scoped policies keyed on user_id.
-- ─────────────────────────────────────────────────────────────
alter table public.evaluations enable row level security;

drop policy if exists "Public can read evaluations" on public.evaluations;
create policy "Public can read evaluations"
  on public.evaluations
  for select
  using (true);

-- Writes are performed with the service role key, which bypasses RLS.
-- No anon insert/update/delete policies are defined on purpose.
