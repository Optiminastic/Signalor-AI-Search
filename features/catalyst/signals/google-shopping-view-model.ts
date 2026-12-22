/** Pure helpers for Google Shopping listings on Product pages. */
import type { ShoppingCheck, ShoppingListing } from '@/lib/api/google-shopping'

const WAITING = new Set(['searching', 'submitting', 'sellers'])

export function money(amount: string, currency: string): string {
  if (!amount) return '-'
  const value = Number(amount)
  if (!Number.isFinite(value)) return amount
  if (!/^[A-Z]{3}$/.test(currency)) return value.toFixed(2)
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(value)
}

export function isWaiting(listing: ShoppingListing): boolean {
  return WAITING.has(listing.state) && listing.found === null
}

/** The table cell: "#3 · £89.00", "Not found", "Checking…" or why it couldn't be checked. */
export function listingLabel(listing: ShoppingListing | undefined): string {
  if (!listing) return '-'
  if (isWaiting(listing)) return 'Checking…'
  if (listing.state === 'failed' || listing.state === 'expired') return 'Couldn’t check'
  if (listing.state === 'skipped') return 'Skipped (budget)'
  if (!listing.found) return 'Not found'
  const price = listing.price ? ` · ${money(listing.price, listing.currency)}` : ''
  return `#${listing.rank ?? '?'}${price}`
}

export type CheapestTone = 'good' | 'bad' | 'none'

/** The cheapest other seller, and whether you beat it. */
export function cheapestLabel(listing: ShoppingListing | undefined): {
  text: string
  tone: CheapestTone
} {
  if (!listing?.found) return { text: '-', tone: 'none' }
  if (listing.state === 'sellers' || listing.state === 'submitting')
    return { text: 'Checking…', tone: 'none' }
  if (!listing.cheapest_other) return { text: 'No other sellers', tone: 'none' }
  const text = money(listing.cheapest_other, listing.currency)
  if (listing.is_cheapest === null) return { text, tone: 'none' }
  return listing.is_cheapest
    ? { text: `${text} (cheapest)`, tone: 'good' }
    : { text: `${text} (undercut)`, tone: 'bad' }
}

export interface SummaryCell {
  label: string
  help: string
  value: string
  footer: string
}

/** The "In Google Shopping" cell of the Product pages totals strip. */
export function googleSummaryCell(check: ShoppingCheck): SummaryCell {
  const help =
    'Products found listed by you in Google Shopping, out of those checked (up to 20, best-scoring first).'
  if (check.status === 'running')
    return { label: 'In Google Shopping', help, value: '…', footer: 'checking now' }
  if (check.status === 'failed')
    return { label: 'In Google Shopping', help, value: '-', footer: check.error || 'check failed' }
  const footer = check.undercut_count
    ? `${check.undercut_count} undercut by another seller`
    : `of ${check.products_checked} checked`
  return {
    label: 'In Google Shopping',
    help,
    value: `${check.found_count}/${check.products_checked}`,
    footer,
  }
}
