-- Row Level Security policies (baseline). Review/tighten per deployment.

alter table public.organizations enable row level security;
alter table public.organization_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.departments enable row level security;
alter table public.job_categories enable row level security;
alter table public.job_positions enable row level security;
alter table public.candidates enable row level security;
alter table public.candidate_documents enable row level security;
alter table public.job_applications enable row level security;
alter table public.application_status_history enable row level security;
alter table public.interviews enable row level security;
alter table public.interview_feedback enable row level security;
alter table public.clients enable row level security;
alter table public.staffing_requests enable row level security;
alter table public.placements enable row level security;
alter table public.employees enable row level security;
alter table public.employee_documents enable row level security;
alter table public.employee_employment_history enable row level security;
alter table public.employee_contracts enable row level security;
alter table public.leave_types enable row level security;
alter table public.leave_requests enable row level security;
alter table public.attendance_records enable row level security;
alter table public.performance_reviews enable row level security;
alter table public.payroll_records enable row level security;
alter table public.employee_exits enable row level security;
alter table public.tasks enable row level security;
alter table public.notifications enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.activities enable row level security;
alter table public.audit_logs enable row level security;

-- Helper: current user's org
create or replace function public.current_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.profiles where id = auth.uid();
$$;

-- Helper: is super admin
create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'super_admin'
  );
$$;

-- Helper: has role in org
create or replace function public.has_org_role(org uuid, roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_super_admin() or exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and organization_id = org and role = any(roles)
  );
$$;

-- Profiles: users can read/update own profile; admins can read org profiles
create policy "profiles_select_own_or_org_admin" on public.profiles for select
  using (id = auth.uid() or public.is_super_admin() or (organization_id = public.current_org_id() and public.has_org_role(organization_id, array['admin','hr_manager','recruitment_manager']::public.app_role[])));
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_insert_self" on public.profiles for insert with check (id = auth.uid() or public.is_super_admin());

-- User roles: readable by self/org admins; managed by admins
create policy "user_roles_select" on public.user_roles for select
  using (user_id = auth.uid() or public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]));
create policy "user_roles_manage_admin" on public.user_roles for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]));

-- Organizations: members can read own org; super admin manages
create policy "orgs_select_member" on public.organizations for select
  using (public.is_super_admin() or id = public.current_org_id());
create policy "orgs_manage_super_admin" on public.organizations for all
  using (public.is_super_admin()) with check (public.is_super_admin());

-- Generic org-scoped read for staff roles
-- (applied per table; keep simple baseline)

-- Job positions: public can read published jobs; staff manage
create policy "jobs_public_read" on public.job_positions for select
  using (is_public = true and status = 'published' or public.is_super_admin() or organization_id = public.current_org_id());
create policy "jobs_staff_manage" on public.job_positions for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]));

-- Job categories/departments
create policy "job_categories_read" on public.job_categories for select using (true);
create policy "job_categories_manage" on public.job_categories for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]));
create policy "departments_read" on public.departments for select
  using (public.is_super_admin() or organization_id = public.current_org_id());
create policy "departments_manage" on public.departments for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

-- Applications: public can insert (website apply); staff can read/manage within org
create policy "applications_public_insert" on public.job_applications for insert with check (true);
create policy "applications_staff_select" on public.job_applications for select
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer','hr_manager']::public.app_role[]));
create policy "applications_staff_update" on public.job_applications for update
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]));

-- Staffing requests: public insert; staff manage
create policy "staffing_requests_public_insert" on public.staffing_requests for insert with check (true);
create policy "staffing_requests_staff_select" on public.staffing_requests for select
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','hr_manager']::public.app_role[]));
create policy "staffing_requests_staff_manage" on public.staffing_requests for update
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]));

-- Contact enquiries: public insert; staff read
create policy "enquiries_public_insert" on public.contact_enquiries for insert with check (true);
create policy "enquiries_staff_select" on public.contact_enquiries for select
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','hr_manager']::public.app_role[]));
create policy "enquiries_staff_update" on public.contact_enquiries for update
  using (public.is_super_admin() or public.has_org_role(organization_id, array['
