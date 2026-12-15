-- Run once in the Supabase SQL editor. All access goes through the service-role key on the server;
-- RLS is enabled with no policies, so the anon key can read and write nothing.

create table if not exists reports (
  id text primary key check (id ~ '^[a-z0-9]{10}$'),
  workload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
alter table reports enable row level security;

create table if not exists leads (
  id bigserial primary key,
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id text references reports(id),
  kind text not null default 'report' check (kind in ('report','price_alerts')),
  wants_call boolean not null default false,
  created_at timestamptz not null default now()
);
alter table leads enable row level security;
create index if not exists leads_email_idx on leads (email);

create table if not exists rate_limits (
  key text primary key,
  n int not null,
  reset_at timestamptz not null
);
alter table rate_limits enable row level security;

create table if not exists llm_spend (
  day date primary key,
  usd numeric not null default 0
);
alter table llm_spend enable row level security;

-- Fixed-window counter. Returns true if the hit is allowed.
create or replace function hit_rate_limit(p_key text, p_window_seconds int, p_limit int)
returns boolean language plpgsql as $$
declare allowed boolean;
begin
  insert into rate_limits as r (key, n, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set n = case when r.reset_at <= now() then 1 else r.n + 1 end,
        reset_at = case when r.reset_at <= now() then now() + make_interval(secs => p_window_seconds) else r.reset_at end
  returning n <= p_limit into allowed;
  return allowed;
end $$;

-- Atomically reserve spend against the daily cap. Returns false (and reserves nothing) if it would exceed it.
create or replace function reserve_spend(p_day date, p_amount numeric, p_cap numeric)
returns boolean language plpgsql as $$
declare n int;
begin
  insert into llm_spend (day, usd) values (p_day, 0) on conflict (day) do nothing;
  update llm_spend set usd = usd + p_amount where day = p_day and usd + p_amount <= p_cap;
  get diagnostics n = row_count;
  return n > 0;
end $$;

create or replace function adjust_spend(p_day date, p_delta numeric)
returns void language sql as $$
  update llm_spend set usd = greatest(0, usd + p_delta) where day = p_day;
$$;
