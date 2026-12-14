-- Migration 0005: tables for matching, training, goals, client contacts,
-- exit checklists, notification preferences, role permissions and system settings.

-- ---------------------------------------------------------------------------
-- Candidate profile extensions
-- ---------------------------------------------------------------------------
create table if not exists public.candidate_skills (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  skill text not null,
  level text,
  years_experience numeric(4,1),
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_experience (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  employer text,
  job_title text,
  start_date date,
  end_date date,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_education (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  institution text,
  qualification text,
  field_of_study text,
  start_year int,
  end_year int,
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_references (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  name text not null,
  relationship text,
  phone text,
  email text,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Client CRM
-- ---------------------------------------------------------------------------
create table if not exists public.client_contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  full_name text not null,
  job_title text,
  email text,
  phone text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Staffing requirements and matching
-- ---------------------------------------------------------------------------
create table if not exists public.staffing_request_requirements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  staffing_request_id uuid not null references public.staffing_requests(id) on delete cascade,
  requirement text not null,
  category text,
  is_essential boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_matches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  staffing_request_id uuid not null references public.staffing_requests(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  score numeric(5,2),
  rationale text,
  status text not null default 'suggested',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (staffing_request_id, candidate_id)
);

-- ---------------------------------------------------------------------------
-- Onboarding, goals, training, compensation
-- ---------------------------------------------------------------------------
create table if not exists public.employee_onboarding (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  status text not null default 'in_progress',
  start_date date,
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.performance_goals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  review_id uuid references public.performance_reviews(id) on delete set null,
  title text not null,
  description text,
  target_date date,
  progress numeric(5,2) default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employee_training (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  title text not null,
  provider text,
  start_date date,
  end_date date,
  status text not null default 'planned',
  certificate_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.compensation_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  salary numeric(12,2),
  allowances numeric(12,2) default 0,
  deductions numeric(12,2) default 0,
  effective_date date,
  currency text not null default 'NGN',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employee_exit_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  exit_id uuid not null references public.employee_exits(id) on delete cascade,
  task text not null,
  assignee text,
  due_date date,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Collaboration and administration
-- ---------------------------------------------------------------------------
create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  author text,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  email_applications boolean not null default true,
  email_interviews boolean not null default true,
  email_leave boolean not null default true,
  email_documents boolean not null default true,
  whatsapp_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  role public.app_role not null,
  permission text not null,
  allowed boolean not null default true,
  created_at timestamptz not null default now(),
  unique (role, permission)
);

create table if not exists public.system_settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  key text not null,
  value jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, key)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_candidate_skills_candidate on public.candidate_skills(candidate_id);
create index if not exists idx_candidate_experience_candidate on public.candidate_experience(candidate_id);
create index if not exists idx_candidate_education_candidate on public.candidate_education(candidate_id);
create index if not exists idx_candidate_references_candidate on public.candidate_references(candidate_id);
create index if not exists idx_client_contacts_client on public.client_contacts(client_id);
create index if not exists idx_request_requirements_request on public.staffing_request_requirements(staffing_request_id);
create index if not exists idx_candidate_matches_request on public.candidate_matches(staffing_request_id);
create index if not exists idx_employee_training_employee on public.employee_training(employee_id);
create index if not exists idx_performance_goals_employee on public.performance_goals(employee_id);
create index if not exists idx_compensation_employee on public.compensation_records(employee_id);
create index if not exists idx_exit_tasks_exit on public.employee_exit_tasks(exit_id);
create index if not exists idx_task_comments_task on public.task_comments(task_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'candidate_matches','employee_onboarding','performance_goals','employee_training',
    'compensation_records','employee_exit_tasks','notification_preferences','system_settings'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'candidate_skills','candidate_experience','candidate_education','candidate_references',
    'client_contacts','staffing_request_requirements','candidate_matches','employee_onboarding',
    'performance_goals','employee_training','compensation_records','employee_exit_tasks',
    'task_comments','notification_preferences','role_permissions','system_settings'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'candidate_skills','candidate_experience','candidate_education','candidate_references',
    'client_contacts','staffing_request_requirements','candidate_matches','employee_onboarding',
    'performance_goals','employee_training','compensation_records','employee_exit_tasks',
    'task_comments','system_settings'
  ]
  loop
    execute format('drop policy if exists staff_all on public.%I', t);
    execute format(
      'create policy staff_all on public.%I for all using (public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id))) with check (public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id)))',
      t
    );
  end loop;
end $$;

-- Employees can read their own training and goals.
drop policy if exists training_self_select on public.employee_training;
create policy training_self_select on public.employee_training for select
  using (exists (
    select 1 from public.employees e
    where e.id = employee_training.employee_id and e.user_id = auth.uid()
  ));

drop policy if exists goals_self_select on public.performance_goals;
create policy goals_self_select on public.performance_goals for select
  using (exists (
    select 1 from public.employees e
    where e.id = performance_goals.employee_id and e.user_id = auth.uid()
  ));

-- Notification preferences: the owner or staff.
drop policy if exists notification_prefs_select on public.notification_preferences;
create policy notification_prefs_select on public.notification_preferences for select
  using (user_id = auth.uid() or public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id)));

drop policy if exists notification_prefs_write on public.notification_preferences;
create policy notification_prefs_write on public.notification_preferences for all
  using (user_id = auth.uid() or public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id)))
  with check (user_id = auth.uid() or public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id)));

drop policy if exists role_permissions_select on public.role_permissions;
create policy role_permissions_select on public.role_permissions for select
  using (public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id)));

drop policy if exists role_permissions_manage on public.role_permissions;
create policy role_permissions_manage on public.role_permissions for all
  using (public.is_super_admin() or (organization_id = public.current_org_id() and public.has_org_role(organization_id, array['admin']::public.app_role[])))
  with check (public.is_super_admin() or (organization_id = public.current_org_id() and public.has_org_role(organization_id, array['admin']::public.app_role[])));

-- ---------------------------------------------------------------------------
-- Grants for Supabase API roles
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert on all tables in schema public to anon;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, anon;
