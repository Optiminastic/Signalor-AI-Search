import type { AccountBrand } from '@/lib/api/account-settings'
import type { Usage } from '@/lib/api/payments'

import { countOf } from '../shared/settings-dates'

export interface Meter {
  label: string
  /** The big number, already worded. */
  value: string
  /** "of 150" beside it; '' when there is no limit. */
  of: string
  /** 0 to 100, or null when there is no limit to measure against. */
  percent: number | null
  note: string
}

const percentOf = (used: number, max: number): number =>
  Math.min(100, Math.round((used / max) * 100))

function counted(label: string, used: number, max: number): Omit<Meter, 'note'> {
  const value = used.toLocaleString('en-US')
  if (max <= 0) return { label, value, of: '', percent: null }
  return { label, value, of: `of ${max.toLocaleString('en-US')}`, percent: percentOf(used, max) }
}

/** The brand nearest its own cap: the caps are per brand, so a sum would hide a full one. */
function busiest(
  brands: AccountBrand[],
  used: (b: AccountBrand) => number,
): AccountBrand | undefined {
  return [...brands].sort((a, b) => used(b) - used(a))[0]
}

function perBrand(
  label: string,
  { total, cap, days }: { total: number; cap: number; days: number },
  top: { name: string; used: number } | undefined,
): Meter {
  const value = total.toLocaleString('en-US')
  if (cap <= 0) return { label, value, of: '', percent: null, note: `No limit. Last ${days} days` }
  if (!top || top.used === 0) {
    return { label, value, of: '', percent: 0, note: `Up to ${cap} per brand every ${days} days` }
  }
  return {
    label,
    value,
    of: '',
    percent: percentOf(top.used, cap),
    note: `Most: ${top.name}, ${top.used} of ${cap} in ${days} days`,
  }
}

function brandsMeter(usage: Usage): Meter {
  const max = usage.limits.max_projects
  const left = Math.max(0, max - usage.usage.projects)
  const room = left === 0 ? 'Every slot is used' : `${left} more can be added`
  return { ...counted('Brands', usage.usage.projects, max), note: max > 0 ? room : 'No limit' }
}

function allowanceMeter(usage: Usage): Meter {
  const { uncapped, used_pct: used } = usage.ai_allowance
  if (uncapped) {
    return { label: 'AI allowance', value: 'No limit', of: '', percent: null, note: 'For AI work' }
  }
  const value = `${Math.round(used)}%`
  return {
    label: 'AI allowance',
    value,
    of: 'used',
    percent: Math.min(100, Math.round(used)),
    note: 'AI work pauses at 100%',
  }
}

/** The five meters on Plan & usage, from the same counts the plan limits use. */
export function usageMeters(usage: Usage, brands: AccountBrand[]): Meter[] {
  const days = usage.window_days
  const analyses = busiest(brands, b => b.analyses)
  const fixes = busiest(brands, b => b.autofixes)
  return [
    brandsMeter(usage),
    {
      ...counted('Tracked prompts', usage.usage.prompts, usage.limits.max_prompts),
      note: `Across ${countOf(usage.usage.projects, 'brand')}`,
    },
    perBrand(
      'Analyses',
      { total: usage.usage.analyses_30d, cap: usage.limits.max_analyses_per_month, days },
      analyses && { name: analyses.name, used: analyses.analyses },
    ),
    perBrand(
      'Auto-fixes',
      { total: usage.usage.autofixes_30d, cap: usage.limits.max_autofixes_per_month, days },
      fixes && { name: fixes.name, used: fixes.autofixes },
    ),
    allowanceMeter(usage),
  ]
}
