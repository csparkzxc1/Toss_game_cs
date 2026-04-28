-- Sammae-gyeong schema bootstrap.
-- Run via `supabase db push` or paste into SQL editor.

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  toss_user_key text unique not null,
  created_at timestamptz default now()
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  product_id text not null,
  order_id text unique not null,
  status text not null,
  expires_at timestamptz,
  created_at timestamptz default now()
);
create index if not exists subscriptions_user_idx on subscriptions(user_id);

create table if not exists progress (
  user_id uuid references users(id) primary key,
  highest_level int default 1,
  total_stars int default 0,
  gems int default 50,
  unlocked_themes jsonb default '["animal","snack"]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists game_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  level int not null,
  theme_id text not null,
  cleared boolean not null,
  stars int default 0,
  score int,
  duration_ms int,
  played_at timestamptz default now()
);
create index if not exists game_records_user_played_idx
  on game_records(user_id, played_at desc);

create table if not exists daily_challenge (
  date date primary key,
  level_seed text not null,
  theme_id text not null,
  level int not null
);

create table if not exists daily_leaderboard (
  date date,
  user_id uuid references users(id) on delete cascade,
  score int not null,
  primary key (date, user_id)
);
create index if not exists daily_leaderboard_score_idx
  on daily_leaderboard(date, score desc);

-- Lockdown: only the service role talks to these tables. Miniapp clients
-- always go through the API, never Supabase directly.
alter table users enable row level security;
alter table subscriptions enable row level security;
alter table progress enable row level security;
alter table game_records enable row level security;
alter table daily_challenge enable row level security;
alter table daily_leaderboard enable row level security;
