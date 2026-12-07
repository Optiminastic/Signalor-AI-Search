# Signalor staff console

Internal admin panel for Signalor staff: users, usage, credits (with per-user limit
overrides), billing and an audit log. Separate from the customer app on purpose.

## How it fits together

- **This app** (Next.js 16) renders every page on the server. The browser never talks
  to the backend; the console token lives in an `httpOnly`, `SameSite=Strict` cookie.
- **Backend:** `apps/admin_console` in the Signalor backend, under `/api/admin/`.
  Every endpoint requires a Django **staff** user (`is_staff`) and is rate limited;
  sign-ins, user views and limit changes are written to an append-only audit log.
- **Limit overrides** are stored in `accounts.UsageLimitOverride` and read by the
  product's own limit checks, so a change applies to the customer immediately.

## Run locally

```bash
pnpm install
cp .env.example .env.local      # ADMIN_API_URL=http://localhost:8000
pnpm dev                        # http://localhost:3001/admin
```

Open http://localhost:3002/admin if you run it with `--port 3002` (the app always
lives under `/admin`; the bare root redirects there).

Give someone access: an admin invites them from **Team & access** (single-use link,
7 days). The very first admin is created on the backend with
`python manage.py createsuperuser`. Removing access there signs them out at once.

## Deploy (signalor.ai/admin)

The console is its own Next app with `basePath: '/admin'`. signalor.ai forwards
`/admin` to it (see `next.config.mjs` at the repo root, `rewrites`).

1. Deploy this folder as its own project (e.g. a second Vercel project with root
   directory `admin`). Env: `ADMIN_API_URL` (backend URL); optionally
   `ADMIN_ALLOWED_ORIGINS` (default `signalor.ai`).
2. On the signalor.ai project set `ADMIN_CONSOLE_ORIGIN` to that deployment's URL.
3. On the backend set `ADMIN_CONSOLE_URL=https://signalor.ai/admin` (invite links)
   and run migrations.

## Checks

```bash
pnpm typecheck
```
