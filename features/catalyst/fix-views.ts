/** The parts a long list of fixes is split into, so only one is on the screen at a time. */
import type { ErrorSeverity } from '@/features/catalyst/overview-errors'
import type { FixGroup } from '@/lib/api/fixes'

export type FixViewKey = 'sites' | ErrorSeverity

export interface FixView {
  key: FixViewKey
  label: string
  count: number
}

const SEVERITIES: { key: ErrorSeverity; label: string }[] = [
  { key: 'critical', label: 'Critical' },
  { key: 'warning', label: 'Warnings' },
  { key: 'notice', label: 'Notices' },
]

/** The parts that have something in them: the sites AI used first, then the worst fixes. */
export function fixViews(group: FixGroup): FixView[] {
  const sites: FixView[] =
    group.key === 'off_page'
      ? [{ key: 'sites', label: 'Sites', count: group.count - group.items.length }]
      : []
  const fixes = SEVERITIES.map(({ key, label }) => ({
    key,
    label,
    count: group.items.filter(fix => fix.severity === key).length,
  }))
  return [...sites, ...fixes].filter(view => view.count > 0)
}
