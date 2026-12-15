-- Migration 0007: Declaration checkbox acknowledgement for client registrations.
-- The client signs the declaration by ticking a checkbox; their full name is
-- inserted into the declaration and stored in declaration_name.

alter table public.client_registrations
  add column if not exists declaration_accepted boolean not null default false;

comment on column public.client_registrations.declaration_accepted is
  'True when the client ticked the declaration checkbox before submitting.';
