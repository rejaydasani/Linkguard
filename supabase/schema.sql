-- LinkGuard database schema
-- Run this once in your Supabase project's SQL Editor
-- (Dashboard → SQL Editor → New query → paste this → Run)

-- One row per customer account. Plan and Stripe IDs live here so a single
-- email can own multiple monitored sites under one subscription.
create table if not exists accounts (
  email text primary key,
  plan text not null default 'free' check (plan in ('free', 'starter', 'agency')),
  status text not null default 'active' check (status in ('active', 'past_due', 'canceled')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

-- One row per monitored website, owned by an account.
create table if not exists sites (
  id uuid primary key default gen_random_uuid(),
  email text not null references accounts(email) on delete cascade,
  url text not null,
  last_scanned_at timestamptz,
  last_score int,
  created_at timestamptz not null default now(),
  unique (email, url)
);

-- One row per scan, so customers can see history over time (Starter/Agency feature).
create table if not exists scans (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  score int,
  issues jsonb,
  scanned_at timestamptz not null default now()
);

create index if not exists scans_site_id_idx on scans (site_id);
create index if not exists sites_email_idx on sites (email);

-- Note on security: these tables are only ever read/written from server-side
-- API routes using the Supabase *service role* key (never exposed to the
-- browser), so Row Level Security is not required for this MVP. If you later
-- query Supabase directly from client-side code, enable RLS on these tables
-- first and write policies scoped to the signed-in user.
