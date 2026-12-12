# Beryl Technology Ltd. Platform

Recruitment, staffing, and human capital management platform for Beryl Technology Ltd.

## What’s included (current foundation)

- Public website (home, about, services, careers, jobs, contact, legal pages) with Beryl branding/content
- Working public form APIs with server-side validation and reference IDs:
  - staffing request (`BSR-*`)
  - job application (`BJA-*`)
  - contact enquiry (`BEN-*`)
- Admin dashboard foundation (overview + module pages for recruitment/HR/client/staffing operations)
- Local JSON fallback data store (`.data/`, gitignored) for demo/dev when Supabase is not configured
- Supabase scaffolding (client/server/admin/middleware helpers) and SQL migrations in `database/migrations/`

## Tech stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4
- Zod validation
- Supabase (planned/ready for Auth, Postgres, Storage, RLS)

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
copy .env.example .env.local
```

3. Run the app:

```bash
npm run dev
```

Open http://localhost:3000

## Demo mode vs Supabase mode

- **Demo/local mode (no Supabase env vars):** public forms and dashboard CRUD use local `.data/*.json` files.
- **Supabase mode:** set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, then apply migrations in `database/migrations/`.

## Useful scripts

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Notes

- `.env*` files are ignored (except `.env.example`).
- The platform is being implemented in stages; auth/RBAC hardening and full production workflows are in progress.
