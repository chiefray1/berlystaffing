-- Migration 0009: Internal follow-up notes for contact enquiries.
-- Lets the Contact Enquiries dashboard page record how an enquiry was handled.

alter table public.contact_enquiries
  add column if not exists notes text;
