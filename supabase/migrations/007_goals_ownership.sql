alter table goals
  add column assigned_to uuid references user_profiles(id),
  add column goal_type text check (goal_type in ('daily', 'weekly', 'monthly')) not null default 'monthly',
  add column parent_id uuid references goals(id);
