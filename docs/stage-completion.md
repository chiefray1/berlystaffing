# Stage completion — Beryl Technology Ltd. platform

All stages are implemented and verified against a live Supabase project. Each stage lists its main evidence.

| # | Stage | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Inspection & foundation | Complete | Next.js App Router project, brand tokens, shared layout, env templates, docs |
| 2 | Public website | Complete | Home, About, Services (+3 detail pages), Careers, Jobs, Job detail, Job application, Client staffing request, Contact, Privacy, Terms, 404; responsive, reference-matched blue/red theme, compact header/footer, local brand images, SEO metadata |
| 3 | Supabase schema, RLS, storage | Complete | `0001_init.sql` (35 tables, enums, indexes, triggers), `0002_rls.sql`, `0003_seed.sql`, `0004_grants.sql`, `0005_matching_training_admin.sql`, storage buckets |
| 4 | Authentication & RBAC | Complete | Supabase auth, login/register/forgot/reset, callback, session helpers, role guards, admin-only APIs, staff/client/employee routing |
| 5 | Dashboard shell & overview | Complete | Grouped sidebar navigation (workspace, recruitment, clients, people, finance, communication, insights, admin), live KPI cards, trends, needs-attention alerts, session provider, sign out |
| 6 | Job management | Complete | CRUD for job positions/categories, published jobs feed `/jobs`, public fallback roles |
| 7 | Candidates & recruitment ATS | Complete | Candidate database, application auto-linking, full 16-stage pipeline, status timeline, application detail page |
| 8 | Interviews & feedback | Complete | Interview scheduling from ATS, interview register, feedback table support |
| 9 | Client management | Complete | Client CRUD, client portal request lookup |
| 10 | Staffing requests & matching | Complete | Public request intake with full requirements, reference IDs, pipeline history, candidate scoring and shortlisting, placements/deployments |
| 11 | Employee management | Complete | Employee records, employment categories, contracts, exits with clearance checklists, portal profile |
| 12 | Onboarding | Complete | Onboarding task register per employee, status tracking |
| 13 | Documents & compliance | Complete | Supabase Storage upload, signed URLs, expiry warnings, verify/reject, delete, search/filter, employee self-upload |
| 14 | Attendance & leave | Complete | Attendance register, leave requests with approvals, employee portal leave submission + notifications |
| 15 | Performance management | Complete | Review records with scores, strengths, improvements, goals, performance goal table |
| 16 | Payroll & compensation | Complete | Payroll records, approval statuses, compensation history, printable payslip per record |
| 17 | Contracts & communications | Complete | Contract register + printable contract, Resend email, WhatsApp adapter, AI drafting, delivery log |
| 18 | Reports, audit, notifications, portals, deployment | Complete | CSV exports, audit logs on every mutation, notification centre, three portals, training register, README runbook, smoke test script |

## Verification performed

- `npx tsc --noEmit` — clean
- `npm run lint` — clean
- `npm run build` — succeeds (all public, portal, dashboard and API routes)
- `node scripts/api-test.mjs <admin> <password>` — all checks pass:
  - Supabase sign-in
  - admin users list
  - settings read/write persistence
  - tasks create/update/list/delete
  - job position create, appears on `/jobs`, delete
  - authenticated dashboard render
  - storage upload, document create/verify/delete
  - stats include document-expiry counts
  - payroll record create, payslip render, delete
  - unauthenticated admin API returns 401

## Public routes verified in the browser

- `/jobs`, `/jobs/[slug]`, `/jobs/[slug]/apply` — listings, details, and full application with CV upload
- `/careers` — dynamic openings from the live job database
- `/staffing-request` — full client intake (requirements, quantity, budget, start date)
- `/` and all three service detail pages render with local brand imagery

## Matching verified

- `GET /api/admin/matching?requestId=<uuid>` returns scored candidates with rationale
- `POST /api/admin/matching` saves a shortlist entry to `candidate_matches` and writes an audit log
- Scores combine role keywords, skills, location, availability, and profile completeness

## Public intake verified

- `POST /api/public/staffing-request` → `BSR-20261213-C0Y5V`, row + staff notification in Supabase
- `POST /api/public/job-application` → `BJA-20261213-5FHFV`, candidate auto-created and linked
- `POST /api/public/contact` → `BEN-20261213-4B6N6`, row in `contact_enquiries`
