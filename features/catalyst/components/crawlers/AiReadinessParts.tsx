'use client'

import { partPercent, PART_LABELS, readinessColor } from '@/features/catalyst/ai-readiness'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import type { AiReadiness } from '@/lib/api/siteAuditGeo'

interface AiReadinessPartsProps {
  parts: AiReadiness['parts']
}

/** One row per score part: label, tick meter, points over maximum. */
export function AiReadinessParts({ parts }: AiReadinessPartsProps): JSX.Element {
  return (
    <ul className="flex flex-col gap-2">
      {parts.map(p => {
        const pct = partPercent(p.points, p.max)
        return (
          <li
            key={p.key}
            className="grid grid-cols-[130px_1fr_52px] items-center gap-3 text-[12.5px]"
          >
            <span className="truncate text-[var(--cat-ink-2)]">{PART_LABELS[p.key] ?? p.key}</span>
            <TickBar value={pct} color={readinessColor(pct)} showValue={false} />
            <span className="text-right text-[var(--cat-ink)] tabular-nums">
              {p.points}/{p.max}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
