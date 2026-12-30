-- Migration 0015: Cleaning & fumigation booking requests.
-- Powers the public booking form on the Abuja cleaning website. Writes go
-- through the server-side public API using the service role; staff review
-- and manage requests from the dashboard.

create table if not exists public.cleaning_bookings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  full_name text not null,
  phone text not null,
  email text not null,
  service text not null,
  property_location text not null,
  property_type text not null,
  bedrooms integer,
  bathrooms integer,
  preferred_date date,
  instructions text,
  status text not null default 'new',
  assigned_to uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference)
);

create index if not exists cleaning_bookings_org_idx
  on public.cleaning_bookings(organization_id);
create index if not exists cleaning_bookings_created_idx
  on public.cleaning_bookings(created_at desc);
create index if not exists cleaning_bookings_status_idx
  on public.cleaning_bookings(status);

drop trigger if exists set_updated_at on public.cleaning_bookings;
create trigger set_updated_at before update on public.cleaning_bookings
  for each row execute function public.touch_updated_at();

alter table public.cleaning_bookings enable row level security;

drop policy if exists cleaning_bookings_select on public.cleaning_bookings;
create policy cleaning_bookings_select on public.cleaning_bookings
  for select using (
    public.is_super_admin()
    or public.is_org_staff(organization_id)
  );

drop policy if exists cleaning_bookings_manage on public.cleaning_bookings;
create policy cleaning_bookings_manage on public.cleaning_bookings
  for update
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists cleaning_bookings_delete on public.cleaning_bookings;
create policy cleaning_bookings_delete on public.cleaning_bookings
  for delete using (
    public.is_super_admin()
    or public.has_org_role(organization_id, array['admin']::public.app_role[])
  );

grant select, insert, update, delete on public.cleaning_bookings to authenticated;
grant all privileges on public.cleaning_bookings to service_role;

comment on table public.cleaning_bookings is
  'Booking requests submitted through the Beryl Cleaning & Fumigation website.';
