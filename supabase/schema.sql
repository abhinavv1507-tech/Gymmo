-- Gymmo Supabase Schema (PostgreSQL)
-- Run this in your Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.cat_profiles (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  cat_name text not null,
  level int not null default 1,
  hp int not null default 100,
  agility int not null default 15,
  power int not null default 15,
  xp int not null default 0,
  wins int not null default 0,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.cat_profiles enable row level security;

-- Drop old policies if re-running script
drop policy if exists "Public select cat_profiles" on public.cat_profiles;
drop policy if exists "Public insert cat_profiles" on public.cat_profiles;
drop policy if exists "Public update cat_profiles" on public.cat_profiles;

-- Zero-login demo policies
create policy "Public select cat_profiles"
  on public.cat_profiles
  for select
  using (true);

create policy "Public insert cat_profiles"
  on public.cat_profiles
  for insert
  with check (true);

create policy "Public update cat_profiles"
  on public.cat_profiles
  for update
  using (true)
  with check (true);

-- Idempotent seed data
insert into public.cat_profiles (username, cat_name, level, hp, agility, power, xp, wins)
values
  ('aarav_lifts', 'Biscuit', 6, 140, 38, 42, 620, 4),
  ('riya_moves', 'Mochi', 4, 115, 32, 24, 380, 2),
  ('kabir_runs', 'Nugget', 8, 165, 55, 48, 890, 7),
  ('tara_zen', 'Pebble', 2, 105, 18, 19, 150, 1)
on conflict (username) do nothing;
