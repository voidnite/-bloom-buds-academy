# Bloom Buds Academy

A web application for Bloom Buds Academy — a React + Vite single-page site with
a private branded administration dashboard, powered by Supabase (PostgreSQL
database, authentication and storage). The public website is deployed on Vercel.

---

## Architecture

- **Frontend:** React 18 + Vite, deployed on Vercel.
- **Backend services:** Supabase (PostgreSQL, Auth, Storage, Edge Functions).
- **Admin dashboard:** `/admin` — Supabase Auth email/password sign-in with a
  database-backed administrator allowlist. Only allowlisted accounts can read
  or manage enquiries and blog posts.
- **Django/Render:** retired — the former Django backend and Render PostgreSQL
  database have been removed. The `supabase/migrations/` folder contains the
  complete database schema and security configuration.

---

## Project Structure

```
bloom-buds-academy/
├── frontend/              # React + Vite single-page application
│   └── src/
│       ├── admin/         # Private /admin area (login, enquiries, blog)
│       ├── components/    # Shared UI components
│       ├── pages/         # Public page components
│       ├── services/      # Supabase service modules
│       └── utils/         # Sanitisation and utilities
├── supabase/
│   ├── migrations/        # Version-controlled SQL migrations (apply in order)
│   │   ├── 0001_enquiries_schema.sql
│   │   ├── 0002_admin_allowlist_and_rls.sql
│   │   ├── 0003_submit_enquiry_rpc.sql
│   │   ├── 0004_initial_admin_TEMPLATE.sql
│   │   ├── 0005_enquiry_admin.sql
│   │   ├── 0006_blog_management.sql
│   │   └── 0007_enquiry_trash.sql
│   ├── import/            # Template for importing legacy data (if needed)
│   └── preflight/         # Read-only diagnostic scripts
└── docs/                  # Additional documentation
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18.x+ |
| npm | 9.x+ |

---

## Local Development

```bash
cd frontend
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see .env.example)
npm run dev
```

The development server starts at **http://localhost:5173**.

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build for production (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |

---

## Environment Variables

Create `frontend/.env` from `frontend/.env.example`.

| Variable | Where to find the value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Dashboard → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API → anon / publishable key |

**Never** place the `service_role` or secret key in a `VITE_` variable or any
file tracked by Git.

---

## Supabase Setup

Apply the SQL migrations in `supabase/migrations/` in order (0001 → 0007) using
the Supabase Dashboard SQL Editor. Each file is idempotent (safe to run more
than once). See migration file headers for detailed instructions and
prerequisites.

After running migrations 0001–0003, create the first administrator account:

1. Supabase Dashboard → Authentication → Users → Add user → Create new user.
2. Enter the administrator email and a strong password; tick Auto Confirm User.
3. Authentication → Providers → Email → switch Allow new users to sign up **OFF**.
4. Run migration `0004_initial_admin_TEMPLATE.sql` with the placeholder email
   replaced by the real administrator email.

---

## Deploying to Vercel

- **Root directory:** `frontend`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- SPA routing is handled by `frontend/vercel.json`.
