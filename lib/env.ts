import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URL: z.string().url(),
    BETTER_AUTH_SECRET: z.string().min(1),
    BETTER_AUTH_URL: z.string().url(),
    // Optional — Google OAuth is enabled only when both are present.
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    // Agent mode: HMAC secret shared with ranking-be (GROWTH_AGENT_SIGNING_SECRET there).
    // Optional so the app still boots without it; the agent-mode proxy returns 503.
    GROWTH_AGENT_SIGNING_SECRET: z.string().min(32).optional(),
    // Optional — OTP email delivery via Resend (falls back to dev log when unset).
    // Must match the key read in lib/email.ts and mapped in runtimeEnv below;
    // a mismatch here silently disables sending, since t3-env only exposes keys
    // declared in this schema.
    RESEND_API_KEY: z.string().optional(),
    FROM_EMAIL: z.string().optional(),
    // Org-scoped signed token from the dashboard's Crawler Logs page. Read by
    // middleware.ts to report AI-crawler visits to the backend. Server-only on
    // purpose: it authorizes writing crawler hits for one organization, so a
    // NEXT_PUBLIC_ name would hand that capability to every browser. Unset =
    // crawler reporting stays dormant.
    SIGNALOR_CRAWLER_INGEST_TOKEN: z.string().optional(),
    // Comma-separated staff emails allowed to sign up / sign in with a password
    // (accounts with no inbox, e.g. the read-only platform viewer). Empty = nobody:
    // everyone else signs in with an emailed code or Google, as before.
    STAFF_PASSWORD_EMAILS: z.string().optional(),
    // Optional demo sign-in (lib/demo-login.ts): this one email always gets this 6-digit
    // code, so a demo or reviewer can log in without an inbox. Both empty = off.
    DEMO_LOGIN_EMAIL: z.string().optional(),
    DEMO_LOGIN_CODE: z.string().optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
    // Existing signalor (Django) backend for org/account/analyzer endpoints.
    NEXT_PUBLIC_API_URL: z.string().url().default('http://localhost:8000'),
    // When 'true', the onboarding service returns mocked data instead of calling
    // the backend/OTP — lets the full UI be clicked through without infra.
    NEXT_PUBLIC_USE_STUBS: z.enum(['true', 'false']).default('false'),
    // When 'true', the dashboard Overview shows labelled sample data instead of the
    // brand's numbers - for design previews only. Never set it in production.
    NEXT_PUBLIC_OVERVIEW_DEMO: z.enum(['true', 'false']).default('false'),
    // Analytics — all optional; each tracker stays dormant (or falls back to a
    // built-in default) when its key is unset, and none fire until the user
    // grants consent via the cookie banner.
    NEXT_PUBLIC_AMPLITUDE_API_KEY: z.string().optional(),
    NEXT_PUBLIC_CLARITY_PROJECT_ID: z.string().optional(),
    // Reddit Ads pixel id, from Events Manager. Not a secret. The pixel stays off without it.
    NEXT_PUBLIC_REDDIT_PIXEL_ID: z.string().optional(),
    // X Ads pixel id and the ids of its conversion events, from X Events Manager. Not secrets.
    // The pixel stays off without its id; a conversion without its event id is not sent.
    NEXT_PUBLIC_X_PIXEL_ID: z.string().optional(),
    NEXT_PUBLIC_X_EVENT_SIGN_UP: z.string().optional(),
    NEXT_PUBLIC_X_EVENT_LEAD: z.string().optional(),
    NEXT_PUBLIC_X_EVENT_PURCHASE: z.string().optional(),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GROWTH_AGENT_SIGNING_SECRET: process.env.GROWTH_AGENT_SIGNING_SECRET,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    FROM_EMAIL: process.env.FROM_EMAIL,
    SIGNALOR_CRAWLER_INGEST_TOKEN: process.env.SIGNALOR_CRAWLER_INGEST_TOKEN,
    STAFF_PASSWORD_EMAILS: process.env.STAFF_PASSWORD_EMAILS,
    DEMO_LOGIN_EMAIL: process.env.DEMO_LOGIN_EMAIL,
    DEMO_LOGIN_CODE: process.env.DEMO_LOGIN_CODE,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_USE_STUBS: process.env.NEXT_PUBLIC_USE_STUBS,
    NEXT_PUBLIC_OVERVIEW_DEMO: process.env.NEXT_PUBLIC_OVERVIEW_DEMO,
    NEXT_PUBLIC_AMPLITUDE_API_KEY: process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY,
    NEXT_PUBLIC_CLARITY_PROJECT_ID: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID,
    NEXT_PUBLIC_REDDIT_PIXEL_ID: process.env.NEXT_PUBLIC_REDDIT_PIXEL_ID,
    NEXT_PUBLIC_X_PIXEL_ID: process.env.NEXT_PUBLIC_X_PIXEL_ID,
    NEXT_PUBLIC_X_EVENT_SIGN_UP: process.env.NEXT_PUBLIC_X_EVENT_SIGN_UP,
    NEXT_PUBLIC_X_EVENT_LEAD: process.env.NEXT_PUBLIC_X_EVENT_LEAD,
    NEXT_PUBLIC_X_EVENT_PURCHASE: process.env.NEXT_PUBLIC_X_EVENT_PURCHASE,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
})
