-- Migration 0008: Staff registrations (Staff Registration Form).
-- People looking for work with Beryl register their details, role preferences
-- and declaration. Writes go through the server-side public API using the
-- service role; RLS keeps rows private to staff and the matching applicant.

create table if not exists public.staff_registrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  title text,
  full_name text not null,
  phone text not null,
  alternate_phone text,
  email text not null,
  address text,
  city text,
  state_of_residence text,
  state_of_origin text,
  staff_categories text[] not null default '{}',
  other_staff_category text,
  work_arrangement text,
  preferred_location text,
  availability text,
  expected_salary numeric(12,2),
  years_experience integer,
  skills text,
  experience_summary text,
  qualifications text,
  referee_name text,
  referee_phone text,
  referee_relationship text,
  declaration_name text not null,
  declaration_date date,
  declaration_accepted boolean not null default false,
  status text not null default 'submitted',
  candidate_id uuid references public.candidates(id) on delete set null,
  assigned_to uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create index if not exists staff_registrations_org_idx
  on public.staff_registrations(organization_id);
create index if not exists staff_registrations_email_idx
  on public.staff_registrations(lower(email));
create index if not exists staff_registrations_created_idx
  on public.staff_registrations(created_at desc);

drop trigger if exists set_updated_at on public.staff_registrations;
create trigger set_updated_at before update on public.staff_registrations
  for each row execute function public.touch_updated_at();

alter table public.staff_registrations enable row level security;

drop policy if exists staff_registrations_public_insert on public.staff_registrations;
create policy staff_registrations_public_insert on public.staff_registrations
  for insert with check (true);

drop policy if exists staff_registrations_select on public.staff_registrations;
create policy staff_registrations_select on public.staff_registrations
  for select using (
    public.is_super_admin()
    or public.is_org_staff(organization_id)
    or lower(email) = public.auth_email()
  );

drop policy if exists staff_registrations_manage on public.staff_registrations;
create policy staff_registrations_manage on public.staff_registrations
  for update
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists staff_registrations_delete on public.staff_registrations;
create policy staff_registrations_delete on public.staff_registrations
  for delete using (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin']::public.app_role[])
  );

grant select, insert, update, delete on public.staff_registrations to authenticated;
grant select, insert on public.staff_registrations to anon;
grant all privileges on public.staff_registrations to service_role;
