create table goals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'achieved', 'archived')),
  target_date date,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table goals enable row level security;

-- Policies
create policy "goals_select"
  on goals for select
  using (
    company_id in (
      select company_id from user_companies where user_id = auth.uid()
    )
  );

create policy "goals_insert"
  on goals for insert
  with check (
    company_id in (
      select company_id from user_companies where user_id = auth.uid()
    )
  );

create policy "goals_update"
  on goals for update
  using (
    company_id in (
      select company_id from user_companies where user_id = auth.uid()
    )
  )
  with check (
    company_id in (
      select company_id from user_companies where user_id = auth.uid()
    )
  );

create policy "goals_delete"
  on goals for delete
  using (
    company_id in (
      select company_id from user_companies where user_id = auth.uid()
    )
  );
