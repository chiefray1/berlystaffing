-- Migration 0013: Manager portal.
-- Superadmins assign staff (employees) to field managers. Managers can then
-- manage their assigned staff, record their current location (with history)
-- and submit reports back to the superadmin.

create table if not exists public.manager_staff_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  manager_id uuid not null references public.profiles(id) on delete cascade,
  staff_id uuid not null references public.employees(id) on delete cascade,
  assigned_location text,
  assigned_lat double precision,
  assigned_lng double precision,
  current_location text,
  current_lat double precision,
  current_lng double precision,
  location_updated_at timestamptz,
  status text not null default 'active',
  notes text,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists manager_staff_assignments_org_idx
  on public.manager_staff_assignments(organization_id);
create index if not exists manager_staff_assignments_manager_idx
  on public.manager_staff_assignments(manager_id);
create index if not exists manager_staff_assignments_staff_idx
  on public.manager_staff_assignments(staff_id);
create unique index if not exists manager_staff_assignments_active_staff_idx
  on public.manager_staff_assignments(organization_id, staff_id)
  where status not in ('completed', 'ended', 'inactive');

create table if not exists public.manager_staff_locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assignment_id uuid not null references public.manager_staff_assignments(id) on delete cascade,
  staff_id uuid not null references public.employees(id) on delete cascade,
  manager_id uuid not null references public.profiles(id) on delete cascade,
  location_label text,
  latitude double precision,
  longitude double precision,
  accuracy_m double precision,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists manager_staff_locations_assignment_idx
  on public.manager_staff_locations(assignment_id, recorded_at desc);
create index if not exists manager_staff_locations_manager_idx
  on public.manager_staff_locations(manager_id, recorded_at desc);

create table if not exists public.manager_reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  manager_id uuid not null references public.profiles(id) on delete cascade,
  staff_id uuid references public.employees(id) on delete set null,
  report_type text not null default 'daily',
  title text not null,
  content text not null,
  location text,
  report_date date,
  status text not null default 'submitted',
  review_note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create index if not exists manager_reports_org_idx
  on public.manager_reports(organization_id, created_at desc);
create index if not exists manager_reports_manager_idx
  on public.manager_reports(manager_id, created_at desc);
create index if not exists manager_reports_status_idx
  on public.manager_reports(status);

drop trigger if exists set_updated_at on public.manager_staff_assignments;
create trigger set_updated_at before update on public.manager_staff_assignments
  for each row execute function public.touch_updated_at();

drop trigger if exists set_updated_at on public.manager_reports;
create trigger set_updated_at before update on public.manager_reports
  for each row execute function public.touch_updated_at();

alter table public.manager_staff_assignments enable row level security;
alter table public.manager_staff_locations enable row level security;
alter table public.manager_reports enable row level security;

-- Staff assignments: managers only see their own assignments; superadmins manage all.
drop policy if exists manager_assignments_select on public.manager_staff_assignments;
create policy manager_assignments_select on public.manager_staff_assignments
  for select using (public.is_super_admin() or manager_id = auth.uid());

drop policy if exists manager_assignments_insert on public.manager_staff_assignments;
create policy manager_assignments_insert on public.manager_staff_assignments
  for insert with check (public.is_super_admin());

drop policy if exists manager_assignments_update on public.manager_staff_assignments;
create policy manager_assignments_update on public.manager_staff_assignments
  for update using (public.is_super_admin() or manager_id = auth.uid())
  with check (public.is_super_admin() or manager_id = auth.uid());

drop policy if exists manager_assignments_delete on public.manager_staff_assignments;
create policy manager_assignments_delete on public.manager_staff_assignments
  for delete using (public.is_super_admin());

-- Location history: manager can record and read locations for their own staff.
drop policy if exists manager_locations_select on public.manager_staff_locations;
create policy manager_locations_select on public.manager_staff_locations
  for select using (public.is_super_admin() or manager_id = auth.uid());

drop policy if exists manager_locations_insert on public.manager_staff_locations;
create policy manager_locations_insert on public.manager_staff_locations
  for insert with check (public.is_super_admin() or manager_id = auth.uid());

drop policy if exists manager_locations_delete on public.manager_staff_locations;
create policy manager_locations_delete on public.manager_staff_locations
  for delete using (public.is_super_admin());

-- Reports: managers submit and read their own; superadmin receives and reviews.
drop policy if exists manager_reports_select on public.manager_reports;
create policy manager_reports_select on public.manager_reports
  for select using (public.is_super_admin() or manager_id = auth.uid());

drop policy if exists manager_reports_insert on public.manager_reports;
create policy manager_reports_insert on public.manager_reports
  for insert with check (public.is_super_admin() or manager_id = auth.uid());

drop policy if exists manager_reports_update on public.manager_reports;
create policy manager_reports_update on public.manager_reports
  for update using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists manager_reports_delete on public.manager_reports;
create policy manager_reports_delete on public.manager_reports
  for delete using (public.is_super_admin());

grant select, insert, update, delete on public.manager_staff_assignments to authenticated;
grant select, insert, update, delete on public.manager_staff_locations to authenticated;
grant select, insert, update, delete on public.manager_reports to authenticated;
grant all privileges on public.manager_staff_assignments to service_role;
grant all privileges on public.manager_staff_locations to service_role;
grant all privileges on public.manager_reports to service_role;
