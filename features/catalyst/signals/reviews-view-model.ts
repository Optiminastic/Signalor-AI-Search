/** Pure helpers for Shopping > Reviews. */
import type { Reviews, ReviewSourceData, ReviewSourceKind } from '@/lib/api/reviews'

const SOURCE_LABELS: Record<ReviewSourceKind, string> = {
  google: 'Google',
  trustpilot: 'Trustpilot',
}
const STAR_LEVELS = ['5', '4', '3', '2', '1'] as const

export function sourceLabel(kind: ReviewSourceKind): string {
  return SOURCE_LABELS[kind]
}

/** "4.6" or "-" (never 0 when there's no rating). */
export function ratingText(rating: number | null | undefined): string {
  return rating === null || rating === undefined ? '-' : rating.toFixed(1)
}

/** "+0.2 since last week"; null when there's no earlier refresh to compare with. */
export function ratingChange(change: number | null | undefined): string | null {
  if (change === null || change === undefined) return null
  if (change === 0) return 'no change since last check'
  return `${change > 0 ? '+' : ''}${change.toFixed(1)} since last check`
}

export interface StarRow {
  stars: string
  count: number
  share: number
}

/** 5 to 1 stars with counts and their share of the fetched reviews. */
export function starRows(breakdown: Record<string, number>): StarRow[] {
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0)
  return STAR_LEVELS.map(stars => {
    const count = breakdown[stars] ?? 0
    return { stars, count, share: total ? (count / total) * 100 : 0 }
  })
}

export function sourceOf(data: Reviews, kind: ReviewSourceKind): ReviewSourceData | undefined {
  return data.sources.find(s => s.kind === kind)
}

/** Why a source has no rating to show: missing Google listing, failed refresh, or not checked yet. */
export function missingReason(data: Reviews, kind: ReviewSourceKind): string {
  const source = sourceOf(data, kind)
  if (!source && kind === 'google') {
    return (
      data.last_refresh?.notes.find(n => n.includes('Google')) ??
      'Not checked yet. Refresh to find your Google listing.'
    )
  }
  if (source?.last_attempt?.error) return source.last_attempt.error
  return kind === 'trustpilot' ? 'No Trustpilot reviews yet.' : 'Not checked yet.'
}

export function shortDate(iso: string | null): string {
  if (!iso) return '-'
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}
