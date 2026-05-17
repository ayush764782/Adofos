-- ============================================================
-- Migration 001: Auth + Multi-Tenancy Foundation
-- Tables: companies, user_profiles, user_companies
-- ============================================================

-- ------------------------------------------------------------
-- TABLE: companies
-- ------------------------------------------------------------
create table companies (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  slug       text        not null unique,
  settings   jsonb       not null default '{}',
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- TABLE: user_profiles
-- References auth.users — one profile per Supabase auth user
-- ------------------------------------------------------------
create table user_profiles (
  id         uuid        primary key references auth.users on delete cascade,
  email      text        not null,
  full_name  text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- TABLE: user_companies
-- Junction table: which user belongs to which company, with role
-- ------------------------------------------------------------
create table user_companies (
  user_id    uuid        not null references user_profiles(id) on delete cascade,
  company_id uuid        not null references companies(id) on delete cascade,
  role       text        not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (user_id, company_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table companies     enable row level security;
alter table user_profiles enable row level security;
alter table user_companies enable row level security;

-- ------------------------------------------------------------
-- POLICIES: companies
-- A user can only see companies they belong to (via user_companies)
-- ------------------------------------------------------------
create policy "companies_select"
  on companies
  for select
  to authenticated
  using (
    id in (
      select company_id
      from user_companies
      where user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- POLICIES: user_profiles
-- A user can see their own profile, OR profiles of users
-- who share at least one company with them
-- ------------------------------------------------------------
create policy "user_profiles_select_own"
  on user_profiles
  for select
  to authenticated
  using (
    id = auth.uid()
  );

create policy "user_profiles_select_same_company"
  on user_profiles
  for select
  to authenticated
  using (
    id in (
      select uc2.user_id
      from user_companies uc1
      join user_companies uc2 on uc1.company_id = uc2.company_id
      where uc1.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- POLICIES: user_companies
-- A user can only see their own membership rows
-- ------------------------------------------------------------
create policy "user_companies_select"
  on user_companies
  for select
  to authenticated
  using (
    user_id = auth.uid()
  );
