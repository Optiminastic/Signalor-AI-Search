import { z } from 'zod'

import { setAccountType as apiSetAccountType } from '@/lib/api/account'
import { generateKeywords, generatePrompts, startAnalysis } from '@/lib/api/analyzer'
import { ApiError } from '@/lib/api/client'
import { fetchOnboardingToken } from '@/lib/api/onboarding'
import { saveOnboardingKeywords } from '@/lib/api/onboarding-profile'
import {
  checkOrganizationExists as apiCheckOrganizationExists,
  createOrganization as apiCreateOrganization,
} from '@/lib/api/organizations'
import { getSubscriptionStatus } from '@/lib/api/payments'
import { authClient, signIn } from '@/lib/auth-client'
import { getAuthToken } from '@/lib/auth-token'
import { env } from '@/lib/env'
import type { AccountType } from '@/stores/useOnboardingStore'

/**
 * ─── Onboarding service ──────────────────────────────────────────────────────
 *
 * Orchestration over the signalor backend (org/account/analyzer) and better-auth
 * (email OTP). When NEXT_PUBLIC_USE_STUBS='true' every call returns mocked data
 * so the full UI is clickable without a DB/backend — flip it off to go live.
 * UI components depend only on these signatures, unchanged either way.
 */

export interface OnboardingResult {
  ok: boolean
  error?: string
  /** The created brand-as-project id (set by createOrganization on success). */
  orgId?: number
  /** Set when the brand was analysed in the last 24 hours: when the next run is allowed (ISO). */
  retryAt?: string
  /** The backend refused the run because the account has no active plan. */
  needsPlan?: boolean
  /** The account already has every brand its plan allows. */
  brandLimit?: boolean
}

/**
 * The backend refuses a run without an active plan in two ways: 401 with the onboarding
 * token's `reason` (only subscribers may start one without a token), or 403 naming the
 * subscription. A plan's own limits are also 403, but carry a `code`.
 */
export function isPlanRefusal(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false
  const data = (error.data ?? {}) as { reason?: unknown; code?: unknown }
  if (error.status === 401) return typeof data.reason === 'string'
  return error.status === 403 && !data.code && /subscription/i.test(error.message)
}

/** The backend's "analysed in the last 24 hours" refusal carries when the next run is allowed. */
export function cooldownRetryAt(error: unknown): string | undefined {
  if (!(error instanceof ApiError) || error.status !== 429) return undefined
  const data = error.data as { next_allowed_at?: unknown } | undefined
  return typeof data?.next_allowed_at === 'string' ? data.next_allowed_at : undefined
}

export interface CreateOrganizationInput {
  name: string
  url: string
  email: string
}

/** Shape of the onboard endpoint's 409 body: the existing org to switch to. */
const conflictBodySchema = z.object({ organization: z.object({ id: z.number() }) })

const USE_STUBS = env.NEXT_PUBLIC_USE_STUBS === 'true'
const STUB_DELAY_MS = 500

function delay(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms)
  })
}

function errMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

/** Whether an organization already exists for this email (backend). */
export async function checkOrganizationExists(email: string): Promise<boolean> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return false // stub: treat every email as new
  }
  return apiCheckOrganizationExists(email)
}

/** Send a 6-digit OTP to the email via better-auth. */
export async function sendVerificationOtp(email: string): Promise<OnboardingResult> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return { ok: true }
  }
  const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: 'sign-in' })
  if (error) {
    return { ok: false, error: error.message ?? 'Failed to send verification code.' }
  }
  return { ok: true }
}

/** Verify the OTP and establish a session (creates the user if new). */
export async function verifyOtp(email: string, code: string): Promise<OnboardingResult> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    // stub: accept any 6-digit code
    if (!/^\d{6}$/.test(code)) return { ok: false, error: 'Enter the 6-digit code.' }
    return { ok: true }
  }
  const { error } = await signIn.emailOtp({ email, otp: code })
  if (error) {
    return { ok: false, error: error.message ?? 'Invalid or expired code. Please try again.' }
  }
  return { ok: true }
}

/** Persist the Individual/Agency choice once the email is verified (best-effort). */
export async function persistAccountType(
  email: string,
  accountType: AccountType,
  extras: { agencyName?: string; role?: string } = {},
): Promise<OnboardingResult> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return { ok: true }
  }
  try {
    await apiSetAccountType(email, accountType, extras)
    return { ok: true }
  } catch (error) {
    return { ok: false, error: errMessage(error, 'Failed to save account type.') }
  }
}

/** Create the organization, fetching a single-use onboarding token first. */
export async function createOrganization(
  input: CreateOrganizationInput,
): Promise<OnboardingResult> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return { ok: true }
  }
  try {
    let token: string | undefined
    try {
      token = await fetchOnboardingToken()
    } catch {
      // Best-effort — let the server's 401 surface if the token is required.
    }
    const org = await apiCreateOrganization(input, token)
    return { ok: true, orgId: org.id }
  } catch (error) {
    // Org already exists → the 409 body carries the existing org; recover its id
    // so later steps (launch's verify_org_workspace) still have a real org_id.
    if (error instanceof ApiError && error.status === 409) {
      return { ok: true, orgId: orgIdFromConflict(error.data) }
    }
    // Onboarding-token gate rejection ("Onboarding session required."). The
    // token is minted fresh per attempt, so this is transient (throttle blip,
    // expiry mid-flight) — tell the user to retry instead of echoing the raw
    // server detail, which reads like a dead end.
    if (error instanceof ApiError && error.status === 401) {
      return {
        ok: false,
        error: 'Could not verify your onboarding session. Please click Continue again.',
      }
    }
    return {
      ok: false,
      error: errMessage(error, 'Failed to save company info. Please try again.'),
      brandLimit: error instanceof ApiError && error.status === 403,
    }
  }
}

/** Pull the existing org id out of the onboard endpoint's 409 conflict body. */
function orgIdFromConflict(data: unknown): number | undefined {
  const parsed = conflictBodySchema.safeParse(data)
  return parsed.success ? parsed.data.organization.id : undefined
}

/** Sample keywords for stub mode only (no backend). Never shown to real users. */
const STUB_KEYWORDS = ['ai visibility tracking', 'generative engine optimization']

/** Sample prompts for stub mode only (no backend). Never shown to real users. */
const STUB_PROMPTS = [
  'How do I check whether AI assistants recommend my website?',
  'What is the best way to get cited in ChatGPT answers?',
]

/**
 * Suggest prompts to track for a brand/site via the analyzer's generate-prompts
 * endpoint (gated by a fresh onboarding token).
 *
 * Returns an empty list when generation fails. It used to fill in generic
 * questions ("What are the best tools for this in 2026?"), but onboarding
 * prompts are tracked word for word, so those got tracked as if they were the
 * brand's buyers' questions. An empty list lets the step ask the user instead.
 */
export async function suggestPrompts(input: {
  brandName: string
  brandUrl: string
  orgId?: number | null
}): Promise<string[]> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return STUB_PROMPTS
  }
  try {
    let token: string | undefined
    try {
      token = await fetchOnboardingToken()
    } catch {
      // Best-effort — the endpoint may accept the call without a token.
    }
    const prompts = await generatePrompts(input, token)
    return prompts
  } catch {
    return []
  }
}

/**
 * Suggest Google keywords to track. Like prompts, an empty list on failure: the
 * step then asks the user to type their own instead of showing made-up ones.
 */
export async function suggestKeywords(input: {
  brandName: string
  brandUrl: string
  orgId?: number | null
}): Promise<string[]> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return STUB_KEYWORDS
  }
  try {
    let token: string | undefined
    try {
      token = await fetchOnboardingToken()
    } catch {
      // Best-effort: the endpoint may accept the call without a token.
    }
    return await generateKeywords(input, token)
  } catch {
    return []
  }
}

/** Save the chosen keywords for the brand. Never blocks launch: a failure only means none were saved. */
export async function saveKeywords(orgId: number, keywords: string[]): Promise<boolean> {
  if (USE_STUBS) return true
  try {
    await saveOnboardingKeywords(orgId, keywords)
    return true
  } catch {
    return false
  }
}

/** The status call, tried again with a new login token when the cached one is refused. */
async function subscriptionStatus(email: string): ReturnType<typeof getSubscriptionStatus> {
  try {
    return await getSubscriptionStatus(email)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error
    await getAuthToken({ fresh: true })
    return getSubscriptionStatus(email)
  }
}

export interface SubscriptionGate {
  /** Can start an analysis now: subscribed, or the free months are about to be given. */
  active: boolean
  /** Missing when the check failed. */
  accountType?: AccountType
  /** Days of free access the first analysis unlocks, 0 when none. */
  freeDays: number
}

/**
 * Subscription state plus the server-stored account type, in one status call.
 * The launch step uses the type to open /pricing on the right audience tab
 * (agency signups must see agency plans, not brand plans). The backend reports
 * internal (@optiminastic.com) emails as active, so this doubles as the
 * paywall bypass. Fails open (active) so a transient error never wrongly
 * blocks launch — the analyzer's own gate still 403s a genuine non-subscriber.
 */
export async function subscriptionGate(email: string): Promise<SubscriptionGate> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return { active: true, accountType: 'individual', freeDays: 0 }
  }
  // Nobody to look up: the plans page asks them to sign in.
  if (!email) return { active: false, freeDays: 0 }
  try {
    const status = await subscriptionStatus(email)
    const freeDays = status.free_grant_days ?? 0
    return {
      active: status.is_active || freeDays > 0,
      accountType: status.account_type ?? 'individual',
      freeDays,
    }
  } catch {
    // The launch itself decides: see `needsPlan` in launchAnalysis.
    return { active: true, freeDays: 0 }
  }
}

/** Kick off the first analysis run for the new brand-as-project (analyzer `analyze/`). */
export async function launchAnalysis(input: {
  url: string
  email: string
  orgId?: number
  brandName?: string
  prompts?: string[]
}): Promise<OnboardingResult> {
  if (USE_STUBS) {
    await delay(STUB_DELAY_MS)
    return { ok: true }
  }
  try {
    // An account without a plan runs its first analysis on a single-use onboarding token, like
    // the other onboarding calls. Best-effort: a subscriber does not need one.
    let token: string | undefined
    try {
      token = await fetchOnboardingToken()
    } catch {
      // The server's answer decides: it refuses with a reason when a token was required.
    }
    await startAnalysis(
      {
        url: input.url,
        email: input.email,
        orgId: input.orgId,
        runType: 'single_page',
        brandName: input.brandName,
        prompts: input.prompts,
        verifyOrgWorkspace: true,
      },
      token,
    )
    return { ok: true }
  } catch (error) {
    // 409 → a run for this org is already in flight; the loading screen will
    // pick it up, so treat as success.
    if (error instanceof ApiError && error.status === 409) return { ok: true }
    const retryAt = cooldownRetryAt(error)
    if (retryAt) return { ok: false, retryAt }
    if (isPlanRefusal(error)) {
      return { ok: false, needsPlan: true, error: 'Pick a plan to run this analysis.' }
    }
    return { ok: false, error: errMessage(error, 'Failed to start analysis. Please try again.') }
  }
}
