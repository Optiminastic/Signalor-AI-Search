import type { AccountBrand } from '@/lib/api/account-settings'
import { formatShortDate } from '@/lib/format'

import type { ChipTone } from '../shared/StatusChip'

/** "+6 pts", "-1.5 pts", "No change", or '' when there is nothing to compare with. */
export function changeWords(change: number | null): string {
  if (change === null) return ''
  if (change === 0) return 'no change'
  return `${change > 0 ? '+' : '−'}${Math.abs(change)} pts in 30 days`
}

export function nextAnalysis(brand: AccountBrand, now: Date = new Date()): string {
  if (!brand.next_analysis_at) return 'Paused'
  const due = Date.parse(brand.next_analysis_at) <= now.getTime()
  const when = due ? 'Due now' : formatShortDate(brand.next_analysis_at)
  return brand.frequency === 'once' ? when : `${when}, ${brand.frequency}`
}

export function analysesUsed(brand: AccountBrand): string {
  return brand.analyses_limit > 0
    ? `${brand.analyses} of ${brand.analyses_limit}`
    : String(brand.analyses)
}

const PROFILES: Record<string, { text: string; tone: ChipTone }> = {
  approved: { text: 'Approved', tone: 'good' },
  pending: { text: 'Needs review', tone: 'warn' },
  rejected: { text: 'Rejected', tone: 'bad' },
}

export function profileState(status: string): { text: string; tone: ChipTone } {
  return PROFILES[status] ?? { text: 'Not written yet', tone: 'plain' }
}
