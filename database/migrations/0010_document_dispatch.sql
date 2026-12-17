-- Migration 0010: Deployment letters & document dispatch.
-- Stores the private document library (client pack / staff pack) and every
-- dispatch (recipient, documents, channels, secure access token, delivery log).
-- Files live in the private `company-documents` storage bucket; recipients only
-- reach them through the tokenised delivery page or channel attachments.

create table if not exists public.document_library (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  audience text not null check (audience in ('client', 'staff')),
  name text not null,
  description text,
  file_name text not null,
  storage_bucket text not null default 'company-documents',
  storage_path text not null,
  mime_type text not null default 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  size_bytes bigint,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, storage_path)
);

create index if not exists document_library_org_idx
  on public.document_library(organization_id);
create index if not exists document_library_audience_idx
  on public.document_library(organization_id, audience);

create table if not exists public.document_dispatches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  audience text not null check (audience in ('client', 'staff')),
  engagement_type text not null default 'staff_deployment',
  recipient_name text not null,
  recipient_email text,
  recipient_phone text,
  subject text not null,
  message text,
  letter_body text,
  documents jsonb not null default '[]'::jsonb,
  channels jsonb not null default '[]'::jsonb,
  channel_results jsonb not null default '[]'::jsonb,
  status text not null default 'draft',
  access_token text not null,
  expires_at timestamptz,
  sent_at timestamptz,
  related_type text,
  related_id uuid,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference),
  unique (access_token)
);

create index if not exists document_dispatches_org_idx
  on public.document_dispatches(organization_id);
create index if not exists document_dispatches_created_idx
  on public.document_dispatches(created_at desc);
create index if not exists document_dispatches_status_idx
  on public.document_dispatches(organization_id, status);

drop trigger if exists set_updated_at on public.document_library;
create trigger set_updated_at before update on public.document_library
  for each row execute function public.touch_updated_at();

drop trigger if exists set_updated_at on public.document_dispatches;
create trigger set_updated_at before update on public.document_dispatches
  for each row execute function public.touch_updated_at();

alter table public.document_library enable row level security;
alter table public.document_dispatches enable row level security;

drop policy if exists document_library_select on public.document_library;
create policy document_library_select on public.document_library
  for select using (
    public.is_super_admin() or public.is_org_staff(organization_id)
  );

drop policy if exists document_library_manage on public.document_library;
create policy document_library_manage on public.document_library
  for insert with check (
    public.is_super_admin() or public.is_org_staff(organization_id)
  );

drop policy if exists document_library_update on public.document_library;
create policy document_library_update on public.document_library
  for update
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists document_library_delete on public.document_library;
create policy document_library_delete on public.document_library
  for delete using (
    public.is_super_admin() or public.is_org_staff(organization_id)
  );

drop policy if exists document_dispatches_select on public.document_dispatches;
create policy document_dispatches_select on public.document_dispatches
  for select using (
    public.is_super_admin() or public.is_org_staff(organization_id)
  );

drop policy if exists document_dispatches_insert on public.document_dispatches;
create policy document_dispatches_insert on public.document_dispatches
  for insert with check (
    public.is_super_admin() or public.is_org_staff(organization_id)
  );

drop policy if exists document_dispatches_update on public.document_dispatches;
create policy document_dispatches_update on public.document_dispatches
  for update
  using (public.is_super_admin() or public.is_org_staff(organization_id))
  with check (public.is_super_admin() or public.is_org_staff(organization_id));

drop policy if exists document_dispatches_delete on public.document_dispatches;
create policy document_dispatches_delete on public.document_dispatches
  for delete using (
    public.is_super_admin() or public.is_org_staff(organization_id)
  );

grant select, insert, update, delete on public.document_library to authenticated;
grant select, insert, update, delete on public.document_dispatches to authenticated;
grant all privileges on public.document_library to service_role;
grant all privileges on public.document_dispatches to service_role;
