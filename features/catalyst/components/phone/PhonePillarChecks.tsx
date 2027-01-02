'use client'

import { useId, useState } from 'react'

import { readinessColor } from '@/features/catalyst/ai-readiness'
import { PhoneTicks } from '@/features/catalyst/components/phone/PhoneTicks'
import type { MainPillar } from '@/features/catalyst/pillar-groups'
import type { GeoPillar } from '@/lib/api/geo-pillars'
import { ChevronDown } from '@/lib/icons'

const TICKS = 48
const CARD =
  'mt-3 rounded-[20px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-[18px]'

/** One check: what we looked at, what we found ("5 of 5 pages") and the result. */
function Check({ check }: { check: GeoPillar['checks'][number] }): JSX.Element {
  const { value, detail } = check
  return (
    <li className="border-b border-[var(--cat-border)] py-3.5 last:border-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[15.5px] leading-snug font-medium break-words">{check.label}</p>
          {detail && (
            <p className="mt-0.5 text-[14px] leading-snug [overflow-wrap:anywhere] text-[var(--cat-ink-2)]">
              {detail}
            </p>
          )}
        </div>
        {value === null ? (
          <p className="shrink-0 text-[14px] text-[var(--cat-ink-3)]">Not checked</p>
        ) : (
          <p className="shrink-0 text-[15.5px] font-medium tabular-nums">{Math.round(value)}%</p>
        )}
      </div>
      {value !== null && (
        <div className="mt-2.5">
          <PhoneTicks value={value} color={readinessColor(value)} ticks={TICKS} />
        </div>
      )}
    </li>
  )
}

/** What a part is made of; why there is nothing when it could not be measured. */
function PartChecks({ part }: { part: GeoPillar }): JSX.Element {
  if (part.score === null) {
    return (
      <p className="pt-1 pb-4 text-[15px] text-[var(--cat-ink-2)]">
        {part.reason || 'This could not be measured in the latest analysis.'}
      </p>
    )
  }
  return (
    <ul>
      {part.checks.map(check => (
        <Check key={check.label} check={check} />
      ))}
    </ul>
  )
}

function checkCount(part: GeoPillar): string {
  if (part.score === null) return 'Not measured'
  return part.checks.length === 1 ? '1 check' : `${part.checks.length} checks`
}

/** One part of a pillar, e.g. "Content freshness": tap it to open its checks. */
function PartDropdown({ part }: { part: GeoPillar }): JSX.Element {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={CARD}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(was => !was)}
          className="flex w-full items-center gap-3 py-4 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] leading-snug font-semibold">{part.label}</span>
            <span className="mt-0.5 block text-[14px] text-[var(--cat-ink-2)]">
              {checkCount(part)}
            </span>
          </span>
          {part.score !== null && (
            <span className="shrink-0 text-[17px] font-semibold tabular-nums">
              {Math.round(part.score)}
            </span>
          )}
          <ChevronDown
            size={20}
            aria-hidden
            className={`shrink-0 text-[var(--cat-ink-3)] transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>
      <div id={id} hidden={!open} className="border-t border-[var(--cat-border)] pt-1">
        <PartChecks part={part} />
      </div>
    </div>
  )
}

/** One pillar's checks, its parts closed until tapped. A pillar with one part shows it open. */
export function PhonePillarChecks({ pillar }: { pillar: MainPillar }): JSX.Element {
  const [only, ...others] = pillar.parts
  return (
    <section aria-live="polite" className="px-3.5">
      <h2 className="flex items-baseline justify-between gap-4 px-1 text-[20px] font-semibold tracking-tight">
        {pillar.label}
        {pillar.score !== null && (
          <span className="shrink-0 tabular-nums">{Math.round(pillar.score)}</span>
        )}
      </h2>
      {only && others.length === 0 ? (
        <div className={`${CARD} pt-2`}>
          <PartChecks part={only} />
        </div>
      ) : (
        pillar.parts.map(part => <PartDropdown key={part.key} part={part} />)
      )}
    </section>
  )
}
