-- Beryl Platform initial schema (multi-tenant, Supabase/Postgres)
-- Run in Supabase SQL editor or via supabase db push.

create extension if not exists "pgcrypto";

-- Enums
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
    'candidate_selected','placement_confirmed','staff_onboarding','deployment','active_placement','placement_completed','cancelled'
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

-- Organizations / tenancy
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

-- Profiles (extends auth.users)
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

-- Departments / job taxonomy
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
  title text not null,
  slug text not null,
  summary text,
  description text,
  responsibilities text,
  requirements text,
  location text,
  employment_type text, -- full-time, part-time, contract, temporary, permanent, live-in, live-out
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

-- Candidates & applications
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
  file_url text not null,
  file_type text,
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

-- Interviews
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  application_id
