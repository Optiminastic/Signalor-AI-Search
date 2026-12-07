import type { ReactNode } from 'react'

import { Empty } from '@/components/ui'
import { fmtUsd } from '@/lib/format'
import type { AIUsageShare } from '@/lib/types'

/** Where the money went: one labelled bar per item, sized by its share of spend. */
export function ShareBars({ items, empty }: { items: AIUsageShare[]; empty: string }): ReactNode {
  if (items.length === 0) return <Empty>{empty}</Empty>
  return (
    <ul className="space-y-3">
      {items.map((f) => (
        <li key={f.key || f.label} className="text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-ink-2" title={f.label}>
              {f.label}
              <span className="ml-1.5 text-[12px] text-ink-3">{f.calls.toLocaleString('en-US')} call{f.calls === 1 ? '' : 's'}</span>
            </span>
            <span className="flex-none font-medium tabular-nums">
              {fmtUsd(f.spend_usd)}
              <span className="ml-1.5 font-normal text-ink-3">{Math.round(f.share_pct)}%</span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-sm bg-mist" aria-hidden="true">
            <div className="h-full rounded-sm bg-primary" style={{ width: `${Math.max(f.share_pct, f.spend_usd > 0 ? 1 : 0)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
