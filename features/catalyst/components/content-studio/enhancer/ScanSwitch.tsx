import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import type { PageSectionAudit } from '@/lib/api/content-sections'

import type { ScanView } from './useWorkspace'

interface ScanSwitchProps {
  /** The latest scan, which carries the one before it. */
  latest: PageSectionAudit
  view: ScanView
  onView: (view: ScanView) => void
}

function when(iso: string | null): string {
  if (!iso) return 'earlier'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'earlier'
  return d.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** After a rescan: switch between the new scan and the one it replaced, with both scores. */
export function ScanSwitch({ latest, view, onView }: ScanSwitchProps): JSX.Element | null {
  const previous = latest.previous
  if (!previous) return null
  const options = [
    { value: 'latest' as const, label: `Latest · ${when(latest.scanned_at)}` },
    { value: 'previous' as const, label: `Previous · ${when(previous.scanned_at)}` },
  ]
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Segmented options={options} value={view} onChange={onView} label="Which scan" />
      <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        Score {previous.score} → {latest.score}
      </span>
    </div>
  )
}
