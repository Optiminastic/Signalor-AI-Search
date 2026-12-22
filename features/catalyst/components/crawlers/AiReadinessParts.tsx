'use client'

import { partPercent, PART_LABELS, readinessColor } from '@/features/catalyst/ai-readiness'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { NEG } from '@/features/catalyst/constants'
import type { AiReadiness } from '@/lib/api/siteAuditGeo'

const ROW = 'grid grid-cols-[130px_1fr_52px] items-center gap-3 text-[12.5px]'

interface AiReadinessPartsProps {
  parts: AiReadiness['parts']
  penalty: AiReadiness['penalty']
}

/** Points taken off for problems found on the page, with what was found. */
function PenaltyRow({ penalty }: { penalty: AiReadiness['penalty'] }): JSX.Element {
  const found =
    penalty.reasons.length > 0 ? penalty.reasons.join(', ') : 'Problems found on the page'
  return (
    <li className={`${ROW} border-t border-[var(--cat-border)] pt-2`}>
      <span className="truncate text-[var(--cat-ink-2)]">Penalties</span>
      <span className="truncate text-[var(--cat-ink-3)]" title={found}>
        {found}
      </span>
      <span className="text-right tabular-nums" style={{ color: NEG }}>
        {penalty.points}
      </span>
    </li>
  )
}

/** One row per score part: label, tick meter, points over maximum; then any penalty. */
export function AiReadinessParts({ parts, penalty }: AiReadinessPartsProps): JSX.Element {
  return (
    <ul className="flex flex-col gap-2">
      {parts.map(p => {
        const pct = partPercent(p.points, p.max)
        return (
          <li key={p.key} className={ROW}>
            <span className="truncate text-[var(--cat-ink-2)]">{PART_LABELS[p.key] ?? p.key}</span>
            <TickBar value={pct} color={readinessColor(pct)} showValue={false} />
            <span className="text-right text-[var(--cat-ink)] tabular-nums">
              {p.points}/{p.max}
            </span>
          </li>
        )
      })}
      {penalty.points < 0 && <PenaltyRow penalty={penalty} />}
    </ul>
  )
}
