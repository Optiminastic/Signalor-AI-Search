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
pnpm dev                        # http://localhost:3001
```

Give someone access: an admin invites them from **Team & access** (single-use link,
7 days). The very first admin is created on the backend with
`python manage.py createsuperuser`. Removing access there signs them out at once.

## Deploy (admin.signalor.ai)

1. Deploy this folder as its own project (e.g. a Vercel project with root
   directory `admin`). Env: `ADMIN_API_URL` (backend URL).
2. Add the domain `admin.signalor.ai` to that project and point DNS at it
   (a CNAME record for `admin`).
3. On the backend set `ADMIN_CONSOLE_URL=https://admin.signalor.ai` (invite
   links) and run migrations.

## Checks

```bash
pnpm typecheck
```
