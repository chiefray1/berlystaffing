# Beryl Technology Ltd. Platform

Recruitment, staffing, and human capital management platform for **Beryl Technology Ltd.** — public website, admin dashboard, candidate/client/employee portals, and a Supabase-backed multi-tenant database.

- Live site (production target): configure `NEXT_PUBLIC_SITE_URL`
- Current preview: <http://localhost:4371> (fresh port; use this instead of 3000/3100 if an old cached preview loads)
- GitHub: <https://github.com/chiefray1/berlystaffing>

## What’s implemented

### Public website
- Home, About, Services (+ household, beauty & wellness, corporate detail pages), Careers, Jobs, Job detail, Job application, Client staffing request, Contact, Privacy, Terms, 404
- Public UI uses the Beryl blue/red visual system and compact header/footer from the reference site, with self-hosted brand images and system fonts (no external font dependency)
- Working server-validated forms with reference IDs:
  - staffing request — `BSR-*`
  - job application — `BJA-*`
  - contact enquiry — `BEN-*`
- Searchable/filterable job listings with dedicated detail and application pages
- Public CV upload to the private `cvs` bucket with signed access
- Open positions are read from the database (`job_positions` with `status = published`) with a brand fallback
- Email acknowledgement to the applicant/client and alert to the Beryl inbox when Resend is configured

### Admin dashboard (Supabase auth + role protected)
- Overview with live KPIs, trends, “needs attention” alerts (documents expiring, payroll awaiting approval, pending leave, unread notifications)
- Grouped navigation: Workspace, Recruitment, Clients & placements, People & HR, Finance & legal, Communication, Insights, Administration
- Recruitment ATS: application detail page, full pipeline stages, status history timeline, interview scheduling
- Candidate matching: score candidates against a live staffing request, transparent rationale, save to shortlist
- Job management, candidates, interviews, clients, staffing requests, employees, onboarding, documents, attendance & leave, performance, training, exits & clearance, deployments/placements, payroll, contracts, communications, tasks, notifications, users, settings, reports, audit logs
- Documents: secure upload to Supabase Storage, expiry tracking, verify/delete, search and filters
- Exits: resignation/termination/retirement register with standard clearance checklists and employee status updates
- Payroll: printable payslip per record (`/dashboard/payroll/[id]`)
- Contracts: printable contract per record (`/dashboard/contracts/[id]`)
- Communications: Resend email + WhatsApp Cloud API with delivery log and optional AI drafting
- Reports: live counts and CSV exports for all major collections
- User management: create confirmed users, assign/remove roles, activate/deactivate accounts
- Audit logging on every admin mutation

### Portals
- Candidate portal: application lookup / signed-in application list
- Client portal: staffing requests lookup / signed-in request list
- Employee portal: profile, contracts, leave requests, payslips, documents, tasks, notifications, document upload

### Data, security, multi-tenancy
- Supabase Postgres with full schema, enums, indexes, `updated_at` triggers, and `handle_new_user` profile/role provisioning
- RLS enabled on all tables with organisation-scoped policies
- Service-role access only on the server; frontend uses anon key
- Server-side Zod validation and role checks on every admin API
- Self-registration is limited to `client` / `employee`; staff roles are granted by an administrator
- Storage buckets: `cvs` (private), `employee-documents` (private, signed URLs), `company-assets` (public)

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Supabase (Postgres, Auth, Storage, RLS)
- React Hook Form + Zod, TanStack Query-ready, Recharts-ready
- Lucide icons
- Resend (email), WhatsApp Cloud API, OpenAI-compatible AI, PDFShift/custom PDF — all optional and server-only

## Getting started

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>   # server only — never expose
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Apply the database migrations in order (requires `DATABASE_URL`; use the Supabase pooler connection string):

```bash
node scripts/db.mjs \
  database/migrations/0001_init.sql \
  database/migrations/0002_rls.sql \
  database/migrations/0003_seed.sql \
  database/migrations/0004_grants.sql \
  database/migrations/0005_matching_training_admin.sql
```

Create storage buckets and the first administrator:

```bash
node scripts/setup-storage.mjs
node scripts/create-admin.mjs admin@example.com 'StrongPassword123!' "Administrator Name"   # re-running updates that user's password and roles
```

Run the app:

```bash
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npx tsc --noEmit
```

## Demo vs Supabase mode

- **No Supabase env vars:** public forms and dashboard CRUD use the local JSON store in `.data/` (gitignored). Dashboard access is open for local preview only.
- **Supabase configured:** all reads/writes use Postgres; dashboard, portals, and admin APIs require a signed-in staff account with the right role.

## Environment variables

See `.env.example` for the full list. Key optional integrations:

| Purpose | Variables |
| --- | --- |
| Email (Resend) | `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `NOTIFICATION_EMAIL_TO` |
| WhatsApp Cloud API | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` |
| AI drafting | `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL` |
| PDF rendering | `PDFSHIFT_API_KEY` **or** `PDF_API_URL` (+ `PDF_API_KEY`) |
| Database tooling | `DATABASE_URL` |
| Organisation | `DEFAULT_ORGANIZATION_SLUG` (default `beryl`) |

Secrets are only read on the server. Print-to-PDF works in the browser even when no PDF service is configured.

## Smoke test

With the dev server running and an admin account created:

```bash
node scripts/api-test.mjs admin@example.com 'StrongPassword123!'
```

This signs in through Supabase, then verifies admin users/settings/tasks CRUD, public job publishing, storage upload, document verification, payslip rendering, and unauthenticated API rejection.

## Operational notes

- **Rotate the Supabase service role key** before production if it has ever been shared outside the environment file.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and all provider keys out of the client bundle; they are only used in `app/api/**` and `lib/services/**`.
- The `DATABASE_URL` for scripts should use the Supabase pooler host (`aws-1-<region>.pooler.supabase.com`); direct `db.*.supabase.co` hosts may be IPv6-only.
- Every admin mutation writes to `audit_logs`; review at `/dashboard/audit-logs`.
- RLS policies scope all tenant data by `organization_id`; the app also filters by organisation server-side.

## Project structure

```
app/(public)        marketing site
app/(auth)          login, register, password reset
app/dashboard       staff console (grouped modules for recruitment, people, finance, insights, admin)
app/candidate-portal, app/client-portal, app/employee-portal
app/api             public, admin, portal, auth routes
components          UI primitives, website, dashboard, portal
lib/services        data store, schema mapping, audit, storage, reports
lib/integrations    email, WhatsApp, AI, PDF adapters
lib/auth            session, roles, guards
database/migrations schema, RLS, seed, grants
scripts             db runner, admin creation, storage setup, smoke test
docs                stage notes
```
