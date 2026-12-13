-- Beryl Technology Ltd. Platform - seed data (idempotent).

insert into public.organizations (name, slug, email, phone, address, website, timezone, currency)
values (
  'Beryl Technology Ltd.',
  'beryl',
  'beryldomestics@gmail.com',
  '0903 390 5066',
  'Nigeria',
  'https://beryl-home-and-careers.lovable.app',
  'Africa/Lagos',
  'NGN'
)
on conflict (slug) do update set
  name = excluded.name,
  email = excluded.email,
  phone = excluded.phone,
  website = excluded.website,
  timezone = excluded.timezone,
  currency = excluded.currency;

insert into public.organization_settings (organization_id, key, value)
select o.id, s.key, s.value::jsonb
from public.organizations o
cross join (values
  ('company', '{"name":"Beryl Technology Ltd.","tagline":"Human capital development","phone":"0903 390 5066","email":"beryldomestics@gmail.com","website":"https://beryl-home-and-careers.lovable.app","address":"Nigeria"}'),
  ('regional', '{"timezone":"Africa/Lagos","currency":"NGN"}'),
  ('recruitment', '{"stages":["new_application","initial_screening","under_review","shortlisted","interview_scheduled","interview_completed","assessment","reference_verification","background_verification","selected","offer_sent","offer_accepted","onboarding","hired","rejected","withdrawn"]}'),
  ('integrations', '{"whatsappEnabled":false,"aiEnabled":false,"emailEnabled":false}')
) as s(key, value)
where o.slug = 'beryl'
on conflict (organization_id, key) do nothing;

insert into public.departments (organization_id, name, description)
select o.id, d.name, d.description
from public.organizations o
cross join (values
  ('Household Staffing', 'Domestic and household placements'),
  ('Corporate Staffing', 'Office, admin, and corporate roles'),
  ('Beauty & Wellness', 'Salon, spa, and wellness professionals'),
  ('Recruitment', 'Talent acquisition team'),
  ('Human Resources', 'People operations')
) as d(name, description)
where o.slug = 'beryl'
  and not exists (select 1 from public.departments dep where dep.organization_id = o.id and dep.name = d.name);

insert into public.job_categories (organization_id, name, slug, description)
select o.id, c.name, c.slug, c.description
from public.organizations o
cross join (values
  ('Household Staffing', 'household-staffing', 'Nannies, housekeepers, cooks, drivers'),
  ('Corporate Staffing', 'corporate-staffing', 'Administrators, assistants, coordinators'),
  ('Beauty & Wellness', 'beauty-wellness-staffing', 'Salon and spa professionals')
) as c(name, slug, description)
where o.slug = 'beryl'
on conflict (organization_id, slug) do nothing;

insert into public.leave_types (organization_id, name, days_allowed, is_paid)
select o.id, l.name, l.days_allowed, l.is_paid
from public.organizations o
cross join (values
  ('Annual leave', 20, true),
  ('Sick leave', 10, true),
  ('Casual leave', 5, true),
  ('Maternity leave', 90, true),
  ('Paternity leave', 14, true),
  ('Unpaid leave', 0, false)
) as l(name, days_allowed, is_paid)
where o.slug = 'beryl'
  and not exists (select 1 from public.leave_types lt where lt.organization_id = o.id and lt.name = l.name);
