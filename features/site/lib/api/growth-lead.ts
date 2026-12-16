import axios from 'axios'
import { z } from 'zod'

import {
  countLinks,
  hasHtmlTag,
  hasLetter,
  isValidWebsite,
  looksLikeSpamText,
} from '../lead-checks'

import { apiClient } from './client'

export const GROWTH_SERVICES = [
  { value: 'seo', label: 'SEO – Google search visibility' },
  { value: 'geo', label: 'GEO – AI search visibility' },
  { value: 'aeo', label: 'AEO – Answer engine visibility' },
  { value: 'all', label: 'All of the above' },
] as const

type GrowthService = (typeof GROWTH_SERVICES)[number]['value']

const SERVICE_VALUES = GROWTH_SERVICES.map(s => s.value) as [GrowthService, ...GrowthService[]]

/** Field limits, matching the backend serializer. */
export const GROWTH_LEAD_LIMITS = {
  fullName: 120,
  email: 254,
  companyName: 200,
  website: 500,
  goals: 2000,
  goalsLinks: 2,
} as const

const L = GROWTH_LEAD_LIMITS

/** A trimmed text field with a required minimum and a maximum length. */
function plainText(opts: { min: number; max: number; required: string }): z.ZodString {
  return z
    .string()
    .trim()
    .min(opts.min, opts.required)
    .max(opts.max, `Keep it under ${opts.max} characters.`)
}

/**
 * Client-side validation. The backend (apps/accounts/growth_leads.py)
 * re-validates every field independently, since bots post to the API directly.
 */
export const growthLeadSchema = z.object({
  full_name: plainText({ min: 2, max: L.fullName, required: 'Enter your full name.' })
    .refine(hasLetter, 'Enter your full name.')
    .refine(v => !looksLikeSpamText(v), 'Use letters only, without links or symbols like < >.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your work email.')
    .max(L.email, 'Enter a shorter email address.')
    .email('Enter a valid work email, e.g. jane@acme.com.'),
  company_name: plainText({
    min: 1,
    max: L.companyName,
    required: 'Enter your company or brand name.',
  })
    .refine(hasLetter, 'Enter your company or brand name.')
    .refine(v => !looksLikeSpamText(v), 'Enter the name without links or symbols like < >.'),
  website: z
    .string()
    .trim()
    .min(1, 'Enter your website URL.')
    .max(L.website, `Keep it under ${L.website} characters.`)
    .refine(isValidWebsite, 'Enter a valid website URL, e.g. acme.com.'),
  service: z.enum(SERVICE_VALUES, {
    errorMap: () => ({ message: "Choose what you'd like to improve." }),
  }),
  goals: z
    .string()
    .trim()
    .max(L.goals, 'Keep it under 2,000 characters.')
    .refine(v => countLinks(v) <= L.goalsLinks, 'Include at most 2 links.')
    .refine(v => !hasHtmlTag(v), 'Remove HTML tags from your message.'),
})

export type GrowthLeadInput = z.input<typeof growthLeadSchema>
export type GrowthLeadPayload = z.output<typeof growthLeadSchema>
export type GrowthLeadField = keyof GrowthLeadPayload

const responseSchema = z.object({
  ok: z.literal(true),
  lead_id: z.string().uuid(),
  status: z.string(),
  created_at: z.string(),
})

export type GrowthLeadResult = z.infer<typeof responseSchema>

/** A failed submission, with any per-field messages the backend returned. */
export class GrowthLeadError extends Error {
  readonly fieldErrors: Partial<Record<GrowthLeadField, string>>

  constructor(message: string, fieldErrors: Partial<Record<GrowthLeadField, string>> = {}) {
    super(message)
    this.name = 'GrowthLeadError'
    this.fieldErrors = fieldErrors
  }
}

const FIELD_NAMES: GrowthLeadField[] = [
  'full_name',
  'email',
  'company_name',
  'website',
  'service',
  'goals',
]

function readFieldErrors(data: unknown): Partial<Record<GrowthLeadField, string>> {
  const parsed = z.record(z.array(z.string())).safeParse(data)
  if (!parsed.success) return {}
  const out: Partial<Record<GrowthLeadField, string>> = {}
  for (const field of FIELD_NAMES) {
    const first = parsed.data[field]?.[0]
    if (first) out[field] = first
  }
  return out
}

function toGrowthLeadError(err: unknown): GrowthLeadError {
  if (!axios.isAxiosError(err) || !err.response) {
    return new GrowthLeadError(
      "We couldn't reach our servers. Check your connection and try again.",
    )
  }
  const { status, data } = err.response
  if (status === 429) {
    return new GrowthLeadError('Too many submissions from your network. Please wait a minute.')
  }
  if (status === 400) {
    return new GrowthLeadError('Please fix the highlighted fields.', readFieldErrors(data))
  }
  return new GrowthLeadError('Something went wrong on our side. Please try again shortly.')
}

/**
 * Anti-spam signals checked by the backend: a hidden field people never fill
 * (`company_url`), and how long the form was open before it was sent.
 */
export interface GrowthLeadSignals {
  honeypot: string
  elapsedMs: number
}

export async function submitGrowthLead(
  payload: GrowthLeadPayload,
  signals: GrowthLeadSignals,
): Promise<GrowthLeadResult> {
  const body = {
    ...growthLeadSchema.parse(payload),
    company_url: signals.honeypot,
    elapsed_ms: Math.max(0, Math.round(signals.elapsedMs)),
  }
  try {
    const { data } = await apiClient.post('/api/growth-leads/', body)
    return responseSchema.parse(data)
  } catch (err) {
    if (err instanceof z.ZodError) {
      throw new GrowthLeadError('Something went wrong on our side. Please try again shortly.')
    }
    throw toGrowthLeadError(err)
  }
}
