-- Beryl Technology Ltd. Platform - Row Level Security policies.
-- Deny-by-default: RLS is enabled on every table, then scoped policies are added.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.current_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'super_admin');
$$;

create or replace function public.has_org_role(org uuid, roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_super_admin() or exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role = any(roles)
      and (organization_id = org or organization_id is null)
  );
$$;

create or replace function public.is_org_staff(org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_org_role(org, array['admin','recruitment_manager','hr_manager','recruitment_officer']::public.app_role[]);
$$;

create or replace function public.auth_email()
returns text language sql stable as $$
  select lower(coalesce(auth.jwt()->>'email', ''));
$$;

-- Enable RLS everywhere
do $$
declare t text;
begin
  foreach t in array array[
    'organizations','organization_settings','profiles','user_roles','departments','job_categories',
    'job_positions','candidates','candidate_documents','job_applications','application_status_history',
    'interviews','interview_feedback','clients','staffing_requests','staffing_request_status_history',
    'placements','employees','employee_employment_history','employee_documents','employee_contracts',
    'leave_types','leave_requests','attendance_records','performance_reviews','payroll_records',
    'employee_exits','onboarding_tasks','tasks','notifications','communications','contact_enquiries',
    'activities','audit_logs','document_templates'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Tenancy & identity
-- ---------------------------------------------------------------------------
drop policy if exists orgs_select_member on public.organizations;
create policy orgs_select_member on public.organizations for select
  using (public.is_super_admin() or id = public.current_org_id());

drop policy if exists orgs_manage_super_admin on public.organizations;
create policy orgs_manage_super_admin on public.organizations for all
  using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists settings_select_member on public.organization_settings;
create policy settings_select_member on public.organization_settings for select
  using (public.is_super_admin() or organization_id = public.current_org_id());

drop policy if exists settings_manage_admin on public.organization_settings;
create policy settings_manage_admin on public.organization_settings for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]));

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_super_admin() or (organization_id = public.current_org_id() and public.is_org_staff(organization_id)));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update
  using (public.is_super_admin() or (organization_id = public.current_org_id() and public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[])))
  with check (public.is_super_admin() or (organization_id = public.current_org_id() and public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[])));

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self on public.profiles for insert
  with check (id = auth.uid() or public.is_super_admin());

drop policy if exists user_roles_select on public.user_roles;
create policy user_roles_select on public.user_roles for select
  using (user_id = auth.uid() or public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists user_roles_manage on public.user_roles;
create policy user_roles_manage on public.user_roles for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Taxonomy
-- ---------------------------------------------------------------------------
drop policy if exists departments_select on public.departments;
create policy departments_select on public.departments for select
  using (public.is_super_admin() or organization_id = public.current_org_id());

drop policy if exists departments_manage on public.departments;
create policy departments_manage on public.departments for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists job_categories_select on public.job_categories;
create policy job_categories_select on public.job_categories for select
  using (public.is_super_admin() or organization_id = public.current_org_id());

drop policy if exists job_categories_manage on public.job_categories;
create policy job_categories_manage on public.job_categories for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Jobs (public read of published postings)
-- ---------------------------------------------------------------------------
drop policy if exists jobs_public_read on public.job_positions;
create policy jobs_public_read on public.job_positions for select
  using ((is_public = true and status = 'published') or public.is_super_admin() or organization_id = public.current_org_id());

drop policy if exists jobs_staff_manage on public.job_positions;
create policy jobs_staff_manage on public.job_positions for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Candidates & applications
-- ---------------------------------------------------------------------------
drop policy if exists candidates_staff_all on public.candidates;
create policy candidates_staff_all on public.candidates for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists candidate_documents_staff_all on public.candidate_documents;
create policy candidate_documents_staff_all on public.candidate_documents for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists applications_public_insert on public.job_applications;
create policy applications_public_insert on public.job_applications for insert with check (true);

drop policy if exists applications_staff_select on public.job_applications;
create policy applications_staff_select on public.job_applications for select
  using (
    public.is_super_admin()
    or public.is_org_staff(organization_id)
    or lower(email) = public.auth_email()
  );

drop policy if exists applications_staff_manage on public.job_applications;
create policy applications_staff_manage on public.job_applications for update
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','recruitment_officer']::public.app_role[]));

drop policy if exists applications_admin_delete on public.job_applications;
create policy applications_admin_delete on public.job_applications for delete
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager']::public.app_role[]));

drop policy if exists application_history_staff on public.application_status_history;
create policy application_history_staff on public.application_status_history for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists interviews_staff on public.interviews;
create policy interviews_staff on public.interviews for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists interview_feedback_staff on public.interview_feedback;
create policy interview_feedback_staff on public.interview_feedback for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

-- ---------------------------------------------------------------------------
-- Clients & staffing requests
-- ---------------------------------------------------------------------------
drop policy if exists clients_staff on public.clients;
create policy clients_staff on public.clients for all
  using (public.is_super_admin() or public.is_org_staff(organization_id) or user_id = auth.uid())
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists staffing_requests_public_insert on public.staffing_requests;
create policy staffing_requests_public_insert on public.staffing_requests for insert with check (true);

drop policy if exists staffing_requests_select on public.staffing_requests;
create policy staffing_requests_select on public.staffing_requests for select
  using (
    public.is_super_admin()
    or public.is_org_staff(organization_id)
    or lower(email) = public.auth_email()
  );

drop policy if exists staffing_requests_manage on public.staffing_requests;
create policy staffing_requests_manage on public.staffing_requests for update
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','recruitment_manager','hr_manager']::public.app_role[]));

drop policy if exists staffing_requests_delete on public.staffing_requests;
create policy staffing_requests_delete on public.staffing_requests for delete
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin']::public.app_role[]));

drop policy if exists staffing_history_staff on public.staffing_request_status_history;
create policy staffing_history_staff on public.staffing_request_status_history for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists placements_staff on public.placements;
create policy placements_staff on public.placements for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

-- ---------------------------------------------------------------------------
-- HR
-- ---------------------------------------------------------------------------
drop policy if exists employees_select on public.employees;
create policy employees_select on public.employees for select
  using (public.is_super_admin() or public.is_org_staff(organization_id) or user_id = auth.uid());

drop policy if exists employees_manage on public.employees;
create policy employees_manage on public.employees for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists employment_history_staff on public.employee_employment_history;
create policy employment_history_staff on public.employee_employment_history for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists employee_documents_staff on public.employee_documents;
create policy employee_documents_staff on public.employee_documents for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists employee_contracts_staff on public.employee_contracts;
create policy employee_contracts_staff on public.employee_contracts for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists leave_types_select on public.leave_types;
create policy leave_types_select on public.leave_types for select
  using (public.is_super_admin() or organization_id = public.current_org_id());

drop policy if exists leave_types_manage on public.leave_types;
create policy leave_types_manage on public.leave_types for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists leave_requests_select on public.leave_requests;
create policy leave_requests_select on public.leave_requests for select
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]) or user_id = auth.uid());

drop policy if exists leave_requests_own_insert on public.leave_requests;
create policy leave_requests_own_insert on public.leave_requests for insert
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]) or user_id = auth.uid());

drop policy if exists leave_requests_manage on public.leave_requests;
create policy leave_requests_manage on public.leave_requests for update
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]) or user_id = auth.uid())
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]) or user_id = auth.uid());

drop policy if exists attendance_staff on public.attendance_records;
create policy attendance_staff on public.attendance_records for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists performance_staff on public.performance_reviews;
create policy performance_staff on public.performance_reviews for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists payroll_staff on public.payroll_records;
create policy payroll_staff on public.payroll_records for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists exits_staff on public.employee_exits;
create policy exits_staff on public.employee_exits for all
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]))
  with check (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists onboarding_staff on public.onboarding_tasks;
create policy onboarding_staff on public.onboarding_tasks for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

-- ---------------------------------------------------------------------------
-- Operations
-- ---------------------------------------------------------------------------
drop policy if exists tasks_staff on public.tasks;
create policy tasks_staff on public.tasks for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications for select
  using (public.is_super_admin() or user_id = auth.uid() or (user_id is null and public.is_org_staff(organization_id)));

drop policy if exists notifications_manage on public.notifications;
create policy notifications_manage on public.notifications for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists communications_staff on public.communications;
create policy communications_staff on public.communications for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists enquiries_public_insert on public.contact_enquiries;
create policy enquiries_public_insert on public.contact_enquiries for insert with check (true);

drop policy if exists enquiries_staff_select on public.contact_enquiries;
create policy enquiries_staff_select on public.contact_enquiries for select
  using (public.is_super_admin() or public.is_org_staff(organization_id) or lower(email) = public.auth_email());

drop policy if exists enquiries_staff_manage on public.contact_enquiries;
create policy enquiries_staff_manage on public.contact_enquiries for update
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists activities_staff on public.activities;
create policy activities_staff on public.activities for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists audit_logs_select on public.audit_logs;
create policy audit_logs_select on public.audit_logs for select
  using (public.is_super_admin() or public.has_org_role(organization_id, array['admin','hr_manager']::public.app_role[]));

drop policy if exists audit_logs_insert on public.audit_logs;
create policy audit_logs_insert on public.audit_logs for insert with check (true);

drop policy if exists document_templates_staff on public.document_templates;
create policy document_templates_staff on public.document_templates for all
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));
