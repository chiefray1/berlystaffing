# Stage 1 — Project inspection and foundation (completed)

## What was inspected
- Reference site: https://beryl-home-and-careers.lovable.app (home, services, careers, jobs, contact). About/Privacy/Terms routes did not exist on the reference; they were added as proper pages in this build.
- Local workspace: no existing Beryl project code found in C:Userscosmi (workspace was the user home). A new project was created at `C:Userscosmieryl-platform`.

## Reference design observations (preserved)
- Brand: BTL / Beryl Technology Ltd., "Human capital development" / "Beryl Domestic Staffing Services".
- Tone: people-first, warm, trustworthy, calm.
- Palette: warm off-white background (#fbf8f4), deep green primary (#2f5d57), soft sage accents, warm sand sections, dark green-gray text.
- Typography: elegant serif display headings + clean sans body (implemented with DM Serif Display + DM Sans).
- Hero: "The right people, where they matter most." with home/corporate audience cues and two CTAs.
- Sections: "Good work starts with the right people." + 3 service cards (Household support, Beauty & Wellness, Professional roles), careers CTA, contact CTA.
- Contact: 0903 390 5066 / beryldomestics@gmail.com.
- Careers roles shown: Spa Coordinators, Salon Coordinator, Lash and Brow Tech, Seasoned Braiders, Digital Marketing Manager, Personal Assistant / House Supervisor, Female Videographer.
- Jobs page: two pathways (client staffing request + job application) with working forms.

## What was built (Stage 1 + Stage 2 public website foundation)
- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4.
- Structure aligned to requested layout: app/(public), app/(auth), app/dashboard, app/candidate-portal, app/employee-portal, app/client-portal, app/api, components/*, lib/*, modules/*, database/*, types, tests, docs.
- Reusable UI primitives (Button, Input, Textarea, Label, Badge, Card) and site components (header, footer, forms).
- Public pages: Home, About, Services, Household Staffing, Beauty & Wellness Staffing, Corporate Staffing, Careers, Jobs (client request + job application), Contact, Privacy Policy, Terms.
- Working form submissions with server-side Zod validation and durable local JSON storage fallback (.data/) returning reference numbers (BSR/BJA/BEN). These handlers are the swap point for Supabase in Stage 3.
- Portal/auth/dashboard placeholder routes (honest "scheduled for Stage 4/next stages" — no fake functionality).
- SEO metadata, responsive layout, accessible labels, loading/success/error states on forms.
- Env template (.env.example) — no secrets committed.

## Architecture decisions
- Public site uses route group `(public)` with shared header/footer; portals/dashboard use their own layouts.
- Brand/content constants centralized in `lib/site.ts`.
- Form API routes validate with Zod server-side; storage abstracted in `lib/services/local-store.ts` so Stage 3 can replace with Supabase without touching UI.
- Remote reference images allowed via next.config remotePatterns (brand assets from reference). Can be moved to local/Supabase Storage later.
- Multi-tenant/Supabase/RBAC planned (see Stage 3-5) — not faked in Stage 1.

## Known gaps / next stages
- No Supabase/DB connected yet (Stage 3). Forms persist to local .data/ for now.
- No real auth/RBAC (Stage 4).
- Dashboard modules are placeholders (Stage 5+).
- Reference has no About/Privacy/Terms pages; we added compliant baseline content.
- No automated tests yet beyond type/lint/build (add in Stage 7+ for critical workflows).

## Stage 2 status
Public website pages are implemented and responsive. Next: Stage 3 (Supabase schema/migrations/RLS/storage) and Stage 4 (auth/RBAC), then wire forms to DB.
