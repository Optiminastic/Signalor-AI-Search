# Signalor staff console (admin.signalor.ai)

Internal admin panel for Signalor staff: users, usage, credits (with per-user limit
overrides), billing, backlinks and an audit log.

## How it fits together

- **Part of the customer site's Next.js app**, served on its own domain. Middleware
  rewrites every path on an `admin.` host to `app/admin-console` (pages) and refuses
  everything else there, API included. signalor.ai answers `/admin-console/*` as 404.
- **Separate layouts:** the root layout is a bare document shell. The site's
  styles, trackers and providers live in `app/(site)/layout.tsx`; the console's
  fonts and stylesheet in `app/admin-console/layout.tsx`. Neither loads the other's.
- **Code:** pages in `app/admin-console`, components and server code in `features/admin`.
- **Backend:** `apps/admin_console` under `/api/admin/`, called only from the server
  (`ADMIN_API_URL`); the console token lives in an `httpOnly`, `SameSite=Strict`
  cookie. Every endpoint requires a Django staff user and is audited.

## Run locally

Add `ADMIN_API_URL=http://localhost:8000` to `.env.local`, run `pnpm dev`, and open
`http://admin.localhost:3000` (the site stays on `http://localhost:3000`).

## Deploy

1. On the website's Vercel project: add the domain `admin.signalor.ai` (DNS: CNAME
   `admin`) and the env var `ADMIN_API_URL=https://api.signalor.ai`.
2. Backend: `ADMIN_CONSOLE_URL=https://admin.signalor.ai` (invite links), run
   migrations; the first admin comes from `python manage.py createsuperuser`.
