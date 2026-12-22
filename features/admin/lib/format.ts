const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function fmtDate(iso: string | null | undefined): string {
  return iso ? dateFmt.format(new Date(iso)) : '–'
}

export function fmtDateTime(iso: string | null | undefined): string {
  return iso ? dateTimeFmt.format(new Date(iso)) : '–'
}

export function fmtRelative(iso: string | null | undefined): string {
  if (!iso) return 'Never'
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return fmtDate(iso)
}

export function fmtUsd(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined) return '–'
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

export function fmtGbp(value: number | null | undefined): string {
  if (value === null || value === undefined) return '–'
  return `£${value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function fmtNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '–'
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

/** Large counts in short form: 7,300,000 -> "7.3M". */
export function fmtCompact(value: number | null | undefined): string {
  if (value === null || value === undefined) return '–'
  return value.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })
}

export function userHref(email: string): string {
  return `/users/${encodeURIComponent(email)}`
}

export function usageHref(email: string, days?: number): string {
  return `/ai-usage/${encodeURIComponent(email)}${days ? `?days=${days}` : ''}`
}

export function titleCase(raw: string): string {
  return raw.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

const INTEGRATION_SHORT: Record<string, string> = {
  google_analytics: 'GA4',
  google_search_console: 'GSC',
  shopify: 'Shopify',
  wordpress: 'WordPress',
  woocommerce: 'WooCommerce',
  webflow: 'Webflow',
  nextjs: 'Next.js',
  framer: 'Framer',
  github: 'GitHub',
}

export function integrationLabel(provider: string): string {
  return INTEGRATION_SHORT[provider] ?? titleCase(provider)
}

/** Unit for chart readouts: plain count, US dollars or pounds. */
export type BarUnit = 'count' | 'usd' | 'gbp'

export function formatValue(value: number, unit: BarUnit): string {
  if (unit === 'usd')
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  if (unit === 'gbp')
    return `£${value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  return value.toLocaleString('en-US', { maximumFractionDigits: 1 })
}

// Currencies whose plain symbol can't be mistaken for another here ("$" is US
// dollars across the console). Others show their code: "CAD 20.00".
const PLAIN_SYMBOL = new Set(['USD', 'GBP', 'EUR', 'INR'])

/** Amounts in several currencies, never summed across currencies: "$20.00 · €5.00". */
export function fmtMoneyList(items: Array<{ currency: string; amount: number }>): string {
  if (!items.length) return '–'
  return items
    .map(({ currency, amount }) => {
      const code = (currency || 'USD').toUpperCase()
      try {
        if (PLAIN_SYMBOL.has(code)) {
          return amount.toLocaleString('en-GB', {
            style: 'currency',
            currency: code,
            currencyDisplay: 'narrowSymbol',
          })
        }
        return `${code} ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      } catch {
        return `${code} ${amount.toFixed(2)}`
      }
    })
    .join(' · ')
}
