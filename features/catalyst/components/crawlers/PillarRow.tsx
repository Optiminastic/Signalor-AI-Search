'use client'

import { useCallback, useState } from 'react'

import { readinessColor } from '@/features/catalyst/ai-readiness'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import type { MainPillar } from '@/features/catalyst/pillar-groups'
import type { GeoPillar } from '@/lib/api/geo-pillars'
import { ChevronDown } from '@/lib/icons'

const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_40px_16px] items-center gap-3 @md:grid-cols-[minmax(0,1fr)_110px_40px_16px]'
/** The pillar the Overview linked to. */
const HIGHLIGHT = 'rounded-lg bg-[var(--cat-hover)] ring-1 ring-[var(--cat-border)]'

function CheckRow({ check }: { check: GeoPillar['checks'][number] }): JSX.Element {
  const color = check.value === null ? 'var(--cat-ink-3)' : readinessColor(check.value)
  return (
    <li className="flex items-start gap-2 py-1 text-[12px]">
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className="min-w-0 flex-1 text-[var(--cat-ink-2)]">
        {check.label}
        {check.detail && <span className="text-[var(--cat-ink-3)]"> · {check.detail}</span>}
      </span>
      <span className="shrink-0 text-[var(--cat-ink-3)] tabular-nums">
        {check.value === null ? 'Not checked' : `${check.value}%`}
      </span>
    </li>
  )
}

/** The checks of one part. Its own name and score show only when the pillar has several parts. */
function Part({ part, titled }: { part: GeoPillar; titled: boolean }): JSX.Element {
  return (
    <div className={titled ? 'pt-1 pb-2' : 'pb-2'}>
      {titled && (
        <p className="flex justify-between gap-3 text-[12.5px] font-medium text-[var(--cat-ink)]">
          {part.label}
          <span className="shrink-0 tabular-nums">
            {part.score === null ? 'Not measured' : Math.round(part.score)}
          </span>
        </p>
      )}
      {part.score === null ? (
        <p className="text-[12px] text-[var(--cat-ink-3)]">{part.reason}</p>
      ) : (
        <ul>
          {part.checks.map(check => (
            <CheckRow key={check.label} check={check} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Score({ score }: { score: number | null }): JSX.Element {
  return (
    <>
      <span className="hidden @md:block">
        {score !== null && (
          <TickBar value={score} color={readinessColor(score)} showValue={false} />
        )}
      </span>
      <span className="text-right text-[var(--cat-ink)] tabular-nums">
        {score === null ? '-' : Math.round(score)}
      </span>
    </>
  )
}

interface PillarRowProps {
  pillar: MainPillar
  /** The Overview linked to this pillar: start open, highlighted and in view. */
  linked?: boolean
}

/** One main pillar: its 0-100 score, and on click what is inside it with every check. */
export function PillarRow({ pillar, linked = false }: PillarRowProps): JSX.Element {
  const [open, setOpen] = useState(linked)
  const show = useCallback(
    (row: HTMLLIElement | null) => {
      if (linked) row?.scrollIntoView({ block: 'center' })
    },
    [linked],
  )
  return (
    <li ref={show} className={linked ? `${HIGHLIGHT} -mx-3 px-3` : ''}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className={`${COLUMNS} w-full cursor-pointer py-2.5 text-left text-[13px]`}
      >
        <span className="font-medium text-[var(--cat-ink)]">{pillar.label}</span>
        <Score score={pillar.score} />
        <ChevronDown
          size={14}
          className={`text-[var(--cat-ink-3)] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open &&
        pillar.parts.map(part => (
          <Part key={part.key} part={part} titled={pillar.parts.length > 1} />
        ))}
    </li>
  )
}
