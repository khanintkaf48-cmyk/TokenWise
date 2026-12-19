-- Run this in Supabase SQL Editor. Keep the service-role key only on the server.
create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'TokenWise Optimization Report',
  current_monthly_cost numeric(14, 4) not null check (current_monthly_cost >= 0),
  optimized_monthly_cost numeric(14, 4) not null check (optimized_monthly_cost >= 0),
  annual_savings numeric(14, 4) not null default 0 check (annual_savings >= 0),
  currency char(3) not null default 'USD',
  workloads jsonb not null default '[]'::jsonb,
  breakdown jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_name text,
  role text,
  monthly_spend_band text,
  report_id uuid references public.reports(id) on delete set null,
  created_at timestamptz not null default now()
);

-- The API uses a server-only service role key. Do not expose it in Vite/client env.
alter table public.reports enable row level security;
alter table public.leads enable row level security;
-- No anon policies are created: public reads go through the API's allow-listed projection.
