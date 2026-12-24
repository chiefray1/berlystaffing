-- Migration 0011: Registration uploads and identity details.
-- Staff registrations collect a passport photograph (all staff) and a
-- resume/CV (required for beauty & wellness and corporate professional roles).
-- Client registrations collect a NIN and passport photograph alongside the
-- office/work address and house address already on the form.

alter table public.client_registrations
  add column if not exists nin text,
  add column if not exists passport_url text;

comment on column public.client_registrations.nin is
  'National Identification Number (11 digits) of the client.';
comment on column public.client_registrations.passport_url is
  'Supabase storage signed URL for the client passport photograph.';

alter table public.staff_registrations
  add column if not exists photo_url text,
  add column if not exists resume_url text;

comment on column public.staff_registrations.photo_url is
  'Supabase storage signed URL for the staff passport photograph.';
comment on column public.staff_registrations.resume_url is
  'Supabase storage signed URL for the resume/CV (professional roles).';
