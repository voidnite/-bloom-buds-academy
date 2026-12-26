# Bloom Buds Academy

A web application for Bloom Buds Academy: a React + Vite single-page site with
a private admin dashboard, powered entirely by Supabase (PostgreSQL database,
authentication and API layer). The public website is deployed on Vercel.

---

## Project Structure

```
bloom-buds-academy/
├── frontend/            # React + Vite application (public site + /admin)
│   └── src/admin/      # Private administration area components
├── supabase/
│   ├── migrations/     # Version-controlled SQL migrations (apply in order)
│   └── import/         # TEMPLATE for importing legacy Render data
├── backend/            # Retired Django service — kept for reference only
│                       # (safe to delete once Supabase is verified in production)
├── docs/               # Additional documentation
└── README.md           # This file
```

---

## Architecture

- **Frontend:** React 18 + Vite, hosted on Vercel.
- **Database & API:** Supabase PostgreSQL. The browser talks to Supabase with
  the publishable (anon) key only; Row Level Security decides what each caller
  may do.
- **Public registrations:** the enrolment form calls the `submit_enquiry`
  Postgres function, which validates the payload server-side, assigns the
  unique `REG-####` reference and returns only that reference.
- **Admin dashboard:** `/admin` — email/password sign-in via Supabase Auth,
  gated by a database-backed administrator allowlist (`public.admin_users`).
- **Backend (legacy):** the Django service is no longer used. See
  "Retiring the Django backend" below before deleting anything.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18.x+ |
| npm | 9.x+ |

---

## Local Development (frontend)

```bash
cd frontend
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

The development server starts at **http://localhost:5173**.

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build for production (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |

---

## Supabase Setup (one-time, in order)

All SQL files live in `supabase/migrations/`. Open the Supabase Dashboard →
**SQL Editor** and run each file exactly once, in this order. Each file is
idempotent or clearly marked as a template.

1. `0001_enquiries_schema.sql` — creates the `enquiries` table with all
   registration fields, validation checks, the `REG-####` reference sequence
   and its triggers, plus indexes.
2. `0002_admin_allowlist_and_rls.sql` — enables Row Level Security, creates
   the `admin_users` allowlist and locks every read/update/delete of
   enquiries to allowlisted administrators. Anonymous keys receive **no**
   direct table privileges.
3. `0003_submit_enquiry_rpc.sql` — creates the public `submit_enquiry`
   function (the only anonymous write path; it returns just the reference).
4. `0004_initial_admin_TEMPLATE.sql` — **template**. First create the admin
   user (Dashboard → Authentication → Users → Add user, auto-confirm), then
   disable public sign-ups (Authentication → Providers → Email → turn off
   "Allow new users to sign up"), then replace `<ADMIN_EMAIL@example.com>`
   in the file and run it.

## Environment Variables

`frontend/.env.example` documents the required variables:

| Variable | Value |
|----------|-------|
| `VITE_SUPABASE_URL` | Supabase Project URL (Settings → API) |
| `VITE_SUPABASE_ANON_KEY` | Publishable/anon key (Settings → API) |

Never place the `service_role` or secret keys in the frontend, its
environment files, or its logs.

## Deploying to Vercel

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: the two `VITE_SUPABASE_*` values above.
- SPA rewrites for React Router are handled by `frontend/vercel.json`.

The admin dashboard is served at `/admin` on the deployed site.

---

## Data migration (Render PostgreSQL → Supabase)

Check whether the retired Render database holds real enquiry rows:

```sql
SELECT COUNT(*) FROM registrations_enquiry;
```

- **0 rows** — nothing to migrate; skip the rest of this section.
- **Rows present** — export them (see the header of
  `supabase/import/render_enquiries_import_TEMPLATE.sql` for the exact
  query), convert them into the INSERTs in that template file, run it in the
  Supabase SQL Editor, and confirm the count plus reference numbers match the
  export. The template's final `resync_enquiries_reference_seq()` call must
  run after the import so new references continue past the imported numbers.

Keep the Render database until the Supabase deployment is verified end to end.

---

## Retiring the Django backend

The Django service and its Render deployment are unused by the site once
Supabase is live. Before deleting anything, confirm:

1. The Vercel deployment has no `VITE_API_BASE_URL` dependency in use.
2. A production registration has been submitted and appears in Supabase.
3. The admin dashboard lists it and its status updates correctly.

Then, with the client's explicit approval: remove the `backend/` directory,
`render.yaml`, and the Render web service (databases last). The dormant
frontend files (`services/api.js`, `services/apiClient.js`,
`services/authService.js`, `services/registrationService.js`,
`services/tutorService.js`, `services/testimonialService.js`,
`services/resourceService.js`, `constants/api.js`, and the axios dependency)
can be removed in the same pass — the live code paths no longer import them.

---

## Notes

- The public website design, pages, navigation and registration experience
  are unchanged from the approved version.
- The WhatsApp click-to-chat number and message format are unchanged.
- Registration references remain `REG-####`, generated server-side without
  collisions.
