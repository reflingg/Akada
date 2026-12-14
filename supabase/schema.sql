-- Student profiles: the study details picked during onboarding.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  school      text not null,
  programme   text not null,
  level       integer not null check (level in (100, 200, 300, 400, 500)),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Row Level Security: each student can only see and change their own profile.
alter table public.profiles enable row level security;

create policy "Students can read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Students can create their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Students can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
