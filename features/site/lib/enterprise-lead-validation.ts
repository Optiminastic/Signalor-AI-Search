// Client-side checks for the /contact-sales form. They mirror the backend rules
// (apps/accounts/enterprise.py) so a person sees what to fix before submitting;
// the backend still enforces every rule, since bots post to the API directly.

export const TEAM_SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'] as const

export const LEAD_LIMITS = {
  brandName: 100,
  investment: 1000,
  maxPrompts: 100_000,
  maxBrands: 10_000,
} as const

/** Nobody reads and fills the form in under three seconds (matches the backend). */
export const MIN_FILL_MS = 3000

export type LeadFields = {
  brand_name: string
  website: string
  email: string
  prompts_required: string
  brands_count: string
  current_investment: string
}

export type LeadErrors = Partial<Record<keyof LeadFields, string>>

const LINK_RE = /(https?:\/\/|www\.|\[url|<\s*a\s)/gi
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DOMAIN_RE = /^([a-z0-9-]+\.)+[a-z]{2,}$/i

function countLinks(text: string): number {
  return text.match(LINK_RE)?.length ?? 0
}

function brandNameError(raw: string): string | undefined {
  const value = raw.trim()
  if (value.length < 2) return 'Enter your brand or company name.'
  if (value.length > LEAD_LIMITS.brandName) return 'Keep the brand name under 100 characters.'
  if (countLinks(value) > 0 || /[<>{}]/.test(value) || !/\p{L}/u.test(value)) {
    return 'Enter your brand or company name.'
  }
  return undefined
}

export function isValidWebsite(raw: string): boolean {
  const value = raw.trim()
  if (!value) return false
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`)
    const isHttp = url.protocol === 'http:' || url.protocol === 'https:'
    return isHttp && DOMAIN_RE.test(url.hostname)
  } catch {
    return false
  }
}

function countError(raw: string, max: number): string | undefined {
  if (!raw.trim()) return undefined
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1 || n > max) {
    return `Enter a whole number from 1 to ${max.toLocaleString('en-GB')}.`
  }
  return undefined
}

function investmentError(raw: string): string | undefined {
  if (raw.length > LEAD_LIMITS.investment) return 'Keep this under 1,000 characters.'
  if (countLinks(raw) > 1 || raw.includes('<')) {
    return 'Describe your current investment without links.'
  }
  return undefined
}

/** Field-by-field errors for the form; an empty object means it can be sent. */
export function validateLead(fields: LeadFields): LeadErrors {
  const errors: LeadErrors = {
    brand_name: brandNameError(fields.brand_name),
    website: isValidWebsite(fields.website) ? undefined : 'Enter a valid website, e.g. acme.com.',
    email: EMAIL_RE.test(fields.email.trim()) ? undefined : 'Enter a valid work email.',
    prompts_required: countError(fields.prompts_required, LEAD_LIMITS.maxPrompts),
    brands_count: countError(fields.brands_count, LEAD_LIMITS.maxBrands),
    current_investment: investmentError(fields.current_investment),
  }
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as LeadErrors
}
