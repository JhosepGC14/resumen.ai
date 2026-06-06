-- ─────────────────────────────────────────────────────────────
-- resumen.ai — billing profiles
-- One row per auth user holding their Stripe customer + plan state.
-- Synced from Stripe webhooks via the service role.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id  text unique,
  -- 'free' | 'pro'. 'pro' unlocks unlimited evaluations.
  plan                text not null default 'free' check (plan in ('free', 'pro')),
  current_period_end  timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists profiles_stripe_customer_id_idx
  on public.profiles (stripe_customer_id);

-- ─────────────────────────────────────────────────────────────
-- Row Level Security: users may read their own profile; all writes
-- happen through the service role (Stripe webhook / checkout actions),
-- which bypasses RLS.
-- ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- ─────────────────────────────────────────────────────────────
-- Auto-create a profile row whenever a new auth user signs up.
-- ─────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
