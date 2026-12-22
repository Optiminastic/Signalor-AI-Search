import { z } from 'zod'

import { brandProfileSchema, type BrandProfile } from './brand-profile'
import { apiPost } from './client'
import { authHeaders } from './organizations'

const draftSchema = z.object({
  slug: z.string(),
  profile: brandProfileSchema.nullable(),
})

export interface BrandProfileDraft {
  slug: string
  profile: BrandProfile | null
}

/** Reading a site and its Google results takes longer than a normal call. */
const DRAFT_TIMEOUT_MS = 90_000

/**
 * POST /api/analyzer/onboarding/brand-profile/: reads the brand's site and Google
 * results and returns its draft profile (or the approved one, unchanged).
 */
export async function draftBrandProfile(orgId: number): Promise<BrandProfileDraft> {
  const raw = await apiPost<unknown>(
    '/api/analyzer/onboarding/brand-profile/',
    { org_id: orgId },
    // The backend only drafts for the brand's verified owner, so send the sign-in token.
    { headers: await authHeaders(), signal: AbortSignal.timeout(DRAFT_TIMEOUT_MS) },
  )
  return draftSchema.parse(raw)
}

/** Onboarding token plus sign-in token: the backend grounds prompts in the approved profile. */
export async function promptHeaders(onboardingToken?: string): Promise<Record<string, string>> {
  const token: Record<string, string> = onboardingToken
    ? { 'X-Onboarding-Token': onboardingToken }
    : {}
  return { ...(await authHeaders()), ...token }
}

const suggestedSchema = z.object({
  competitors: z.array(z.object({ name: z.string(), url: z.string().default('') })),
})

export interface SuggestCompetitorsInput {
  orgId: number
  market: string
  /** What the brand does, so the suggestions are direct competitors. */
  about: string
}

/** POST /api/analyzer/onboarding/competitors/: direct competitors for the brand in a market. */
export async function suggestCompetitors({
  orgId,
  market,
  about,
}: SuggestCompetitorsInput): Promise<{ name: string; url: string }[]> {
  const raw = await apiPost<unknown>(
    '/api/analyzer/onboarding/competitors/',
    { org_id: orgId, market, about },
    { headers: await authHeaders(), signal: AbortSignal.timeout(DRAFT_TIMEOUT_MS) },
  )
  return suggestedSchema.parse(raw).competitors
}
