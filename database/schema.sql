create extension if not exists "pgcrypto";

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists resumes (
  id uuid primary key,
  user_id uuid not null references app_users(id) on delete cascade,
  title text not null,
  template_id text not null,
  palette_id text not null,
  locale text not null default 'pt-BR',
  content jsonb not null,
  fit jsonb not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create index if not exists resumes_user_updated_idx on resumes(user_id, updated_at desc);
