-- Migration 0006: Client SOP registrations (Client Registration Form).
-- Clients read the Client SOP (BTL/HR/SOP/DSD-010), acknowledge it, and submit
-- the registration form. Writes go through the server-side public API using
-- the service role; RLS keeps rows private to staff and the matching client.

create table if not exists public.client_registrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  title text,
  full_name text not null,
  work_address text,
  house_address text,
  state_of_origin text,
  lga text,
  phone text not null,
  alternate_phone text,
  email text not null,
  services text[] not null default '{}',
  staff_categories text[] not null default '{}',
  other_staff_category text,
  house_type text,
  number_of_wards integer,
  household_size integer,
  first_child_age text,
  last_child_age text,
  scope_of_job jsonb not null default '[]'::jsonb,
  preferred_communication text[] not null default '{}',
  church_fellowship text,
  declaration_name text not null,
  declaration_date date,
  sop_agreed boolean not null default false,
  sop_reference text not null default 'BTL/HR/SOP/DSD-010',
  status text not null default 'submitted',
  assigned_to uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create index if not exists client_registrations_org_idx
  on public.client_registrations(organization_id);
create index if not exists client_registrations_email_idx
  on public.client_registrations(lower(email));
create index if not exists client_registrations_created_idx
  on public.client_registrations(created_at desc);

drop trigger if exists set_updated_at on public.client_registrations;
create trigger set_updated_at before update on public.client_registrations
  for each row execute function public.touch_updated_at();

alter table public.client_registrations enable row level security;

drop policy if exists client_registrations_public_insert on public.client_registrations;
create policy client_registrations_public_insert on public.client_registrations
  for insert with check (true);

drop policy if exists client_registrations_select on public.client_registrations;
create policy client_registrations_select on public.client_registrations
  for select using (
    public.is_super_admin()
    or public.is_org_staff(organization_id)
    or lower(email) = public.auth_email()
  );

drop policy if exists client_registrations_manage on public.client_registrations;
create policy client_registrations_manage on public.client_registrations
  for update
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists client_registrations_delete on public.client_registrations;
create policy client_registrations_delete on public.client_registrations
  for delete using (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin']::public.app_role[])
  );

grant select, insert, update, delete on public.client_registrations to authenticated;
grant select, insert on public.client_registrations to anon;
grant all privileges on public.client_registrations to service_role;
