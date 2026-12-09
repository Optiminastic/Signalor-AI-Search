import type { ReactNode } from 'react'

import { Empty } from '@/features/admin/components/ui'
import { fmtUsd } from '@/features/admin/lib/format'
import type { AIUsageShare } from '@/features/admin/lib/types'

/** Where the money went: one labelled bar per item, sized by its share of spend. */
export function ShareBars({ items, empty }: { items: AIUsageShare[]; empty: string }): ReactNode {
  if (items.length === 0) return <Empty>{empty}</Empty>
  return (
    <ul className="space-y-3">
      {items.map(f => (
        <li key={f.key || f.label} className="text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-2 min-w-0 truncate" title={f.label}>
              {f.label}
              <span className="text-ink-3 ml-1.5 text-[12px]">
                {f.calls.toLocaleString('en-US')} call{f.calls === 1 ? '' : 's'}
              </span>
            </span>
            <span className="flex-none font-medium tabular-nums">
              {fmtUsd(f.spend_usd)}
              <span className="text-ink-3 ml-1.5 font-normal">{Math.round(f.share_pct)}%</span>
            </span>
          </div>
          <div className="bg-mist mt-1.5 h-1.5 rounded-sm" aria-hidden="true">
            <div
              className="bg-primary h-full rounded-sm"
              style={{ width: `${Math.max(f.share_pct, f.spend_usd > 0 ? 1 : 0)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
