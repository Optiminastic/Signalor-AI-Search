import type { Usage } from '@/lib/api/payments'

const orNoLimit = (n: number): string => (n > 0 ? n.toLocaleString('en-US') : 'No limit')

function perBrand(n: number, days: number): string {
  return n > 0 ? `${n} per brand, every ${days} days` : 'No limit'
}

/** What the plan gives, read from the limits the app enforces. */
export function planIncludes(usage: Usage): { label: string; value: string }[] {
  const { limits, window_days: days } = usage
  const rows = [
    { label: 'Brands', value: orNoLimit(limits.max_projects) },
    { label: 'Tracked prompts', value: orNoLimit(limits.max_prompts) },
    { label: 'AI engines', value: String(limits.engines.length) },
    { label: 'Analyses', value: perBrand(limits.max_analyses_per_month, days) },
    { label: 'Auto-fixes', value: perBrand(limits.max_autofixes_per_month, days) },
  ]
  if (limits.monthly_credits > 0) {
    const value = `${limits.monthly_credits.toLocaleString('en-US')} with every payment`
    rows.push({ label: 'Backlink credits', value })
  }
  return rows
}
