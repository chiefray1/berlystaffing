-- Migration 0012: Add the manager (field operations) role.
-- Kept in its own migration because Postgres does not allow a newly added
-- enum value to be used in the same transaction where it was created.

alter type public.app_role add value if not exists 'manager';
