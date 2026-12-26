-- Migration 0014: Client staff management & feedback, staff clock-in/out,
-- manager weekly/monthly report periods, and staff identity fields.
--
--   * staff_registrations gain house_address, bvn and nin.
--   * client_staff_allocations lets the superadmin allocate staff (employees)
--     to client accounts. Clients see only their own allocations.
--   * client_feedback stores feedback / complaints raised by clients to the
--     superadmin, optionally linked to an allocated staff member.
--   * attendance_records gains timestamp columns for self-service clock-in
--     and clock-out and a daily uniqueness guarantee per employee.
--   * manager_reports gains period_start / period_end for weekly and monthly
--     reporting periods.

-- ---------------------------------------------------------------------------
-- 1. Staff registration identity fields
-- ---------------------------------------------------------------------------
alter table public.staff_registrations
  add column if not exists house_address text,
  add column if not exists bvn text,
  add column if not exists nin text;

comment on column public.staff_registrations.house_address is
  'House address of the staff applicant.';
comment on column public.staff_registrations.bvn is
  'Bank Verification Number (11 digits) of the staff applicant.';
comment on column public.staff_registrations.nin is
  'National Identification Number (11 digits) of the staff applicant.';

-- ---------------------------------------------------------------------------
-- 2. Client staff allocations
-- ---------------------------------------------------------------------------
create table if not exists public.client_staff_allocations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_user_id uuid not null references public.profiles(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  position text,
  work_location text,
  start_date date,
  end_date date,
  status text not null default 'active',
  notes text,
  allocated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists client_staff_allocations_org_idx
  on public.client_staff_allocations(organization_id);
create index if not exists client_staff_allocations_client_idx
  on public.client_staff_allocations(client_user_id);
create index if not exists client_staff_allocations_employee_idx
  on public.client_staff_allocations(employee_id);
create unique index if not exists client_staff_allocations_active_employee_idx
  on public.client_staff_allocations(organization_id, employee_id)
  where status not in ('completed', 'ended', 'inactive');

drop trigger if exists set_updated_at on public.client_staff_allocations;
create trigger set_updated_at before update on public.client_staff_allocations
  for each row execute function public.touch_updated_at();

alter table public.client_staff_allocations enable row level security;

drop policy if exists client_allocations_select on public.client_staff_allocations;
create policy client_allocations_select on public.client_staff_allocations
  for select using (
    public.is_super_admin()
    or client_user_id = auth.uid()
    or public.is_org_staff(organization_id)
  );

drop policy if exists client_allocations_manage on public.client_staff_allocations;
create policy client_allocations_manage on public.client_staff_allocations
  for all using (public.is_super_admin()) with check (public.is_super_admin());

grant select, insert, update, delete on public.client_staff_allocations to authenticated;
grant all privileges on public.client_staff_allocations to service_role;

-- ---------------------------------------------------------------------------
-- 3. Client feedback & complaints to the superadmin
-- ---------------------------------------------------------------------------
create table if not exists public.client_feedback (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_user_id uuid not null references public.profiles(id) on delete cascade,
  staff_id uuid references public.employees(id) on delete set null,
  reference text not null,
  feedback_type text not null default 'feedback',
  subject text not null,
  message text not null,
  status text not null default 'submitted',
  review_note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create index if not exists client_feedback_org_idx
  on public.client_feedback(organization_id, created_at desc);
create index if not exists client_feedback_client_idx
  on public.client_feedback(client_user_id, created_at desc);
create index if not exists client_feedback_status_idx
  on public.client_feedback(status);

drop trigger if exists set_updated_at on public.client_feedback;
create trigger set_updated_at before update on public.client_feedback
  for each row execute function public.touch_updated_at();

alter table public.client_feedback enable row level security;

drop policy if exists client_feedback_select on public.client_feedback;
create policy client_feedback_select on public.client_feedback
  for select using (
    public.is_super_admin()
    or client_user_id = auth.uid()
    or public.is_org_staff(organization_id)
  );

drop policy if exists client_feedback_insert_own on public.client_feedback;
create policy client_feedback_insert_own on public.client_feedback
  for insert with check (public.is_super_admin() or client_user_id = auth.uid());

drop policy if exists client_feedback_manage on public.client_feedback;
create policy client_feedback_manage on public.client_feedback
  for update using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists client_feedback_delete on public.client_feedback;
create policy client_feedback_delete on public.client_feedback
  for delete using (public.is_super_admin());

grant select, insert, update, delete on public.client_feedback to authenticated;
grant all privileges on public.client_feedback to service_role;

-- ---------------------------------------------------------------------------
-- 4. Staff clock-in / clock-out (extension of attendance_records)
-- ---------------------------------------------------------------------------
alter table public.attendance_records
  add column if not exists clock_in_at timestamptz,
  add column if not exists clock_out_at timestamptz,
  add column if not exists worked_minutes integer;

create unique index if not exists attendance_records_employee_day_uidx
  on public.attendance_records(organization_id, employee_id, work_date)
  where employee_id is not null;

drop policy if exists attendance_self_select on public.attendance_records;
create policy attendance_self_select on public.attendance_records
  for select using (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[])
    or employee_id in (
      select e.id from public.employees e
      where e.user_id = auth.uid() or lower(e.email) = public.auth_email()
    )
  );

drop policy if exists attendance_self_insert on public.attendance_records;
create policy attendance_self_insert on public.attendance_records
  for insert with check (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[])
    or employee_id in (
      select e.id from public.employees e
      where e.user_id = auth.uid() or lower(e.email) = public.auth_email()
    )
  );

drop policy if exists attendance_self_update on public.attendance_records;
create policy attendance_self_update on public.attendance_records
  for update using (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[])
    or employee_id in (
      select e.id from public.employees e
      where e.user_id = auth.uid() or lower(e.email) = public.auth_email()
    )
  ) with check (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[])
    or employee_id in (
      select e.id from public.employees e
      where e.user_id = auth.uid() or lower(e.email) = public.auth_email()
    )
  );

-- ---------------------------------------------------------------------------
-- 5. Manager weekly / monthly report periods
-- ---------------------------------------------------------------------------
alter table public.manager_reports
  add column if not exists period_start date,
  add column if not exists period_end date;

comment on column public.manager_reports.period_start is
  'First day covered by a weekly or monthly report.';
comment on column public.manager_reports.period_end is
  'Last day covered by a weekly or monthly report.';
