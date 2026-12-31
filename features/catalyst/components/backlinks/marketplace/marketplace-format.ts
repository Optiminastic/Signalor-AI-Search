import type { MarketplaceSort } from '@/lib/api/marketplace'

export const SORT_OPTIONS: { value: MarketplaceSort; label: string }[] = [
  { value: 'authority', label: 'Highest DA' },
  { value: 'traffic', label: 'Most traffic' },
  { value: 'price_low', label: 'Lowest price' },
  { value: 'price_high', label: 'Highest price' },
  { value: 'domain', label: 'Domain A–Z' },
]

export const AUTHORITY_OPTIONS = [
  { value: '', label: 'Any DA' },
  { value: '30', label: 'DA 30 or more' },
  { value: '50', label: 'DA 50 or more' },
  { value: '70', label: 'DA 70 or more' },
]

/** 12500 -> "12,500 credits"; 1 -> "1 credit". */
export function formatCredits(n: number): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? 'credit' : 'credits'}`
}

/** 120000 -> "120K", null -> "—". */
export function formatTraffic(n: number | null): string {
  if (n === null) return '—'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`
  return String(n)
}

/** The site a brand URL points at, without scheme or "www.". */
export function siteHost(url: string | undefined): string {
  if (!url) return ''
  try {
    return new URL(url.includes('//') ? url : `https://${url}`).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export interface OrderFormValues {
  targetUrl: string
  anchorText: string
}

/** A customer-facing problem with the form, or null when it can be sent. */
export function orderFormProblem(values: OrderFormValues, brandHost: string): string | null {
  let host = ''
  try {
    const parsed = new URL(values.targetUrl.trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('scheme')
    host = parsed.hostname.replace(/^www\./, '')
  } catch {
    return 'Enter the full address of your page, starting with https://.'
  }
  if (brandHost && host !== brandHost && !host.endsWith(`.${brandHost}`))
    return `The link must point to your own site (${brandHost}).`
  const anchor = values.anchorText.trim()
  if (!anchor) return 'Enter the link text (anchor).'
  if (anchor.length > 300) return 'Keep the link text under 300 characters.'
  return null
}
