-- Beryl Technology Ltd. Platform - full initial schema (Postgres / Supabase)
-- Multi-tenant, organization-scoped. Run with `npm run db:migrate`.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.app_role as enum (
    'super_admin','admin','recruitment_manager','hr_manager','recruitment_officer','client','employee'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.job_status as enum ('draft','published','paused','closed','archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.application_status as enum (
    'new_application','initial_screening','under_review','shortlisted','interview_scheduled',
    'interview_completed','assessment','reference_verification','background_verification',
    'selected','offer_sent','offer_accepted','onboarding','hired','rejected','withdrawn'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.staffing_request_status as enum (
    'request_received','requirements_review','client_consultation','requirements_approved',
    'candidate_search','candidates_shortlisted','profiles_submitted','client_interview',
    'candidate_selected','placement_confirmed','staff_onboarding','deployment',
    'active_placement','placement_completed','cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.employee_status as enum (
    'offer_issued','offer_accepted','onboarding','active','probation','confirmed','on_leave',
    'suspended','resigned','terminated','retired','exited','archived'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_status as enum ('pending','in_progress','completed','overdue','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.priority_level as enum ('low','medium','high','urgent');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Tenancy
-- ---------------------------------------------------------------------------
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  email text,
  phone text,
  address text,
  website text,
  logo_url text,
  timezone text not null default 'Africa/Lagos',
  currency text not null default 'NGN',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  key text not null,
  value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, key)
);

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, organization_id, role)
);

-- ---------------------------------------------------------------------------
-- Job taxonomy
-- ---------------------------------------------------------------------------
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  created_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table if not exists public.job_positions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  category_id uuid references public.job_categories(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  category text,
  department text,
  title text not null,
  slug text,
  summary text,
  description text,
  responsibilities text,
  requirements text,
  location text,
  employment_type text,
  experience_level text,
  salary_min numeric(12,2),
  salary_max numeric(12,2),
  salary_currency text default 'NGN',
  salary_public boolean not null default false,
  vacancies integer not null default 1,
  deadline date,
  status public.job_status not null default 'draft',
  is_public boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

-- ---------------------------------------------------------------------------
-- Candidates & applications
-- ---------------------------------------------------------------------------
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  candidate_code text,
  full_name text not null,
  email text,
  phone text,
  address text,
  city text,
  state text,
  location text,
  date_of_birth date,
  gender text,
  photo_url text,
  cv_url text,
  skills text[],
  qualifications text,
  experience_summary text,
  preferred_roles text,
  preferred_location text,
  expected_salary numeric(12,2),
  availability text,
  source text,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, candidate_code)
);

create table if not exists public.candidate_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  name text not null,
  category text,
  file_url text not null,
  file_type text,
  expires_at date,
  status text default 'valid',
  uploaded_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  job_position_id uuid references public.job_positions(id) on delete set null,
  candidate_id uuid references public.candidates(id) on delete set null,
  reference text not null,
  full_name text not null,
  email text not null,
  phone text not null,
  address text,
  city text,
  state text,
  position text,
  cover_note text,
  experience_summary text,
  skills text,
  qualifications text,
  expected_salary text,
  availability text,
  cv_url text,
  passport_photo_url text,
  status public.application_status not null default 'new_application',
  source text default 'website',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create table if not exists public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  application_id uuid not null references public.job_applications(id) on delete cascade,
  from_status text,
  to_status text not null,
  note text,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete cascade,
  candidate_name text,
  position text,
  interview_type text,
  scheduled_at timestamptz,
  location text,
  interviewer text,
  status text not null default 'scheduled',
  notes text,
  outcome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_feedback (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  interview_id uuid not null references public.interviews(id) on delete cascade,
  interviewer text,
  rating integer,
  strengths text,
  concerns text,
  recommendation text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Clients & staffing
-- ---------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  client_type text,
  contact_person text,
  email text,
  phone text,
  location text,
  address text,
  website text,
  industry text,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.staffing_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  reference text not null,
  full_name text not null,
  company_name text,
  email text not null,
  phone text,
  location text,
  staffing_area text,
  position_needed text,
  quantity integer,
  start_date date,
  timeframe text,
  budget_range text,
  responsibilities text,
  details text,
  notes text,
  status public.staffing_request_status not null default 'request_received',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create table if not exists public.staffing_request_status_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  staffing_request_id uuid not null references public.staffing_requests(id) on delete cascade,
  from_status text,
  to_status text not null,
  note text,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.placements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid,
  staffing_request_id uuid references public.staffing_requests(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  employee_name text,
  client_name text,
  position text,
  work_location text,
  start_date date,
  end_date date,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Employment / HR
-- ---------------------------------------------------------------------------
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  candidate_id uuid references public.candidates(id) on delete set null,
  employee_code text,
  full_name text not null,
  email text,
  phone text,
  job_title text,
  department text,
  employment_type text,
  employment_category text,
  hire_date date,
  salary numeric(12,2),
  work_location text,
  status public.employee_status not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, employee_code)
);

create table if not exists public.employee_employment_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  employer text,
  job_title text,
  start_date date,
  end_date date,
  reason_for_leaving text,
  created_at timestamptz not null default now()
);

create table if not exists public.employee_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  name text not null,
  category text,
  file_url text,
  expires_at date,
  status text not null default 'valid',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employee_contracts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  contract_type text,
  start_date date,
  end_date date,
  salary numeric(12,2),
  file_url text,
  status text not null default 'draft',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leave_types (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  days_allowed integer default 0,
  is_paid boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  employee_name text,
  leave_type text,
  start_date date,
  end_date date,
  days integer,
  reason text,
  status text not null default 'pending',
  review_note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  work_date date not null default current_date,
  clock_in time,
  clock_out time,
  status text not null default 'present',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  reviewer text,
  period text,
  review_date date,
  overall_score numeric(5,2),
  strengths text,
  improvements text,
  goals text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payroll_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete set null,
  employee_name text,
  period text,
  gross_pay numeric(12,2),
  deductions numeric(12,2) default 0,
  net_pay numeric(12,2),
  currency text not null default 'NGN',
  status text not null default 'draft',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employee_exits (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  exit_type text,
  exit_date date,
  reason text,
  status text not null default 'in_progress',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.onboarding_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  employee_name text,
  task text not null,
  assignee text,
  due_date date,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Operations
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  assigned_to text,
  assigned_to_id uuid references public.profiles(id) on delete set null,
  related_to text,
  priority public.priority_level not null default 'medium',
  due_date date,
  status public.task_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text,
  type text,
  link text,
  status text not null default 'unread',
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.communications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  recipient text,
  channel text not null default 'email',
  subject text,
  message text,
  date timestamptz default now(),
  status text not null default 'logged',
  related_type text,
  related_id uuid,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text not null default 'new',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text,
  entity_id text,
  summary text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.document_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  kind text not null,
  body text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists profiles_org_idx on public.profiles(organization_id);
create index if not exists user_roles_user_idx on public.user_roles(user_id);
create index if not exists jobs_org_status_idx on public.job_positions(organization_id, status);
create index if not exists candidates_org_idx on public.candidates(organization_id);
create index if not exists applications_org_status_idx on public.job_applications(organization_id, status);
create index if not exists applications_email_idx on public.job_applications(lower(email));
create index if not exists staffing_requests_org_status_idx on public.staffing_requests(organization_id, status);
create index if not exists staffing_requests_email_idx on public.staffing_requests(lower(email));
create index if not exists clients_org_idx on public.clients(organization_id);
create index if not exists employees_org_status_idx on public.employees(organization_id, status);
create index if not exists leave_requests_org_status_idx on public.leave_requests(organization_id, status);
create index if not exists attendance_org_date_idx on public.attendance_records(organization_id, work_date);
create index if not exists payroll_org_period_idx on public.payroll_records(organization_id, period);
create index if not exists notifications_user_status_idx on public.notifications(user_id, status);
create index if not exists audit_logs_org_created_idx on public.audit_logs(organization_id, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'organizations','organization_settings','profiles','departments','job_positions',
    'candidates','employees','employee_documents','employee_contracts','clients',
    'staffing_requests','placements','leave_requests','attendance_records',
    'performance_reviews','payroll_records','employee_exits','onboarding_tasks',
    'tasks','contact_enquiries','job_applications','interviews','document_templates'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- New auth user -> profile + role from signup metadata
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  org_id uuid;
  requested_role public.app_role;
begin
  select id into org_id from public.organizations where slug = 'beryl' limit 1;

  insert into public.profiles (id, organization_id, full_name, email, phone)
  values (
    new.id,
    org_id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.email,
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;

  begin
    requested_role := coalesce((new.raw_user_meta_data->>'role')::public.app_role, 'client');
  exception when others then
    requested_role := 'client';
  end;

  -- Only client/employee self-registration is allowed from the public site.
  if requested_role not in ('client','employee') then
    requested_role := 'client';
  end if;

  insert into public.user_roles (user_id, organization_id, role)
  values (new.id, org_id, requested_role)
  on conflict do nothing;

  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
