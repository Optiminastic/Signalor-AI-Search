/** Where a visitor's prices come from: India has its own plans, the UK and the rest have theirs. */
export type PricingRegion = 'IN' | 'GB' | 'GLOBAL'

export const REGION_OPTIONS: { value: PricingRegion; label: string }[] = [
  { value: 'IN', label: '₹ India' },
  { value: 'GB', label: '£ UK' },
  { value: 'GLOBAL', label: '$ Global' },
]

/** What the footnote under the plans says the prices are in. */
export const REGION_CURRENCY_WORDS: Record<PricingRegion, string> = {
  IN: 'rupees',
  GB: 'pounds',
  GLOBAL: 'US dollars',
}

const INDIA_TIMEZONES = new Set(['Asia/Kolkata', 'Asia/Calcutta'])
const UK_TIMEZONES = new Set(['Europe/London'])

/** An ISO country code (e.g. from an IP lookup) to the region whose prices apply. */
export function regionForCountry(countryCode: string | null | undefined): PricingRegion {
  const code = (countryCode ?? '').toUpperCase()
  if (code === 'IN') return 'IN'
  if (code === 'GB') return 'GB'
  return 'GLOBAL'
}

/** A fast first guess from the browser's timezone, before the IP lookup answers. */
export function regionFromTimezone(timeZone: string | null | undefined): PricingRegion | null {
  if (!timeZone) return null
  if (INDIA_TIMEZONES.has(timeZone)) return 'IN'
  return UK_TIMEZONES.has(timeZone) ? 'GB' : null
}

export function isPricingRegion(value: unknown): value is PricingRegion {
  return REGION_OPTIONS.some(option => option.value === value)
}
