-- ============================================================
-- Migration 004: Leads Table
-- ============================================================

create table leads (
  id          uuid        primary key default gen_random_uuid(),
  company_id  uuid        not null references companies(id) on delete cascade,
  name        text        not null,
  email       text        not null,
  stage       text        not null default 'New',
  score       integer     not null default 0,
  assigned_to text,
  value       integer     not null default 0,
  created_at  timestamptz not null default now()
);

alter table leads enable row level security;

create policy "leads_select"
  on leads
  for select
  to authenticated
  using (
    company_id in (
      select company_id
      from user_companies
      where user_id = auth.uid()
    )
  );

create policy "leads_insert"
  on leads
  for insert
  to authenticated
  with check (
    company_id in (
      select company_id
      from user_companies
      where user_id = auth.uid()
    )
  );
