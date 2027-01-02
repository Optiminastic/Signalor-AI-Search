import { useState } from 'react'

import { formatShortDate } from '@/lib/format'
import { ChevronRight } from '@/lib/icons'

import { countOf } from '../shared/settings-dates'

import { formatTokens, tokensOf, type GroupTotal, type UsageDay } from './ai-usage'

const DAYS_SHOWN = 7
const exact = (n: number): string => `${n.toLocaleString('en-US')} tokens`

const ROW =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 @xl:grid-cols-[minmax(0,1fr)_5.5rem_9rem_5.5rem]'
const NUMBER = 'text-right tabular-nums'
const WIDE = 'hidden @xl:block'

interface JobsProps {
  day: UsageDay
  groups: GroupTotal[]
}

function Jobs({ day, groups }: JobsProps): JSX.Element {
  return (
    <ul className="space-y-2 px-5 pt-1 pb-4 pl-11 text-[13px]">
      {day.jobs.map(job => {
        const group = groups.find(g => g.key === job.group)
        return (
          <li key={`${job.group}-${job.label}`} className={ROW}>
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2 shrink-0 rounded-[2px]"
                style={{ background: group?.color }}
                aria-hidden
              />
              <span className="min-w-0 text-[var(--cat-ink)]">
                {job.label}
                <span className="ml-2 text-[12px] text-[var(--cat-ink-3)]">{group?.name}</span>
              </span>
            </span>
            <span className={`${NUMBER} ${WIDE} text-[var(--cat-ink-2)]`}>{job.times}</span>
            <span className={`${NUMBER} ${WIDE} text-[var(--cat-ink-2)]`}>
              {formatTokens(job.tokens_in)} / {formatTokens(job.tokens_out)}
            </span>
            <span className={`${NUMBER} text-[var(--cat-ink)]`} title={exact(tokensOf(job))}>
              {formatTokens(tokensOf(job))}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

interface DayRowProps extends JobsProps {
  startsOpen: boolean
}

function DayRow({ day, groups, startsOpen }: DayRowProps): JSX.Element {
  return (
    <details className="group/day border-t border-[var(--cat-border)]" open={startsOpen}>
      <summary
        className={`${ROW} cursor-pointer list-none px-5 py-3 text-[13px] transition-colors hover:bg-[var(--cat-hover)]/50 [&::-webkit-details-marker]:hidden`}
      >
        <span className="flex items-center gap-2 font-medium text-[var(--cat-ink)]">
          <ChevronRight
            size={14}
            className="shrink-0 text-[var(--cat-ink-3)] transition-transform group-open/day:rotate-90 motion-reduce:transition-none"
            aria-hidden
          />
          {formatShortDate(day.date)}
        </span>
        <span className={`${NUMBER} ${WIDE} text-[var(--cat-ink-2)]`}>{day.times}</span>
        <span className={WIDE} />
        <span className={`${NUMBER} font-medium text-[var(--cat-ink)]`} title={exact(day.tokens)}>
          {formatTokens(day.tokens)}
        </span>
      </summary>
      <Jobs day={day} groups={groups} />
    </details>
  )
}

interface AiUsageDaysProps {
  days: UsageDay[]
  groups: GroupTotal[]
}

/** Day by day, what the AI worked on: how often, and the tokens it read and wrote. */
export function AiUsageDays({ days, groups }: AiUsageDaysProps): JSX.Element {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? days : days.slice(0, DAYS_SHOWN)
  return (
    <div>
      <div
        className={`${ROW} border-t border-[var(--cat-border)] bg-[var(--cat-hover)]/50 px-5 py-2 text-[12px] font-medium text-[var(--cat-ink-2)]`}
      >
        <span>Day and work</span>
        <span className={`${NUMBER} ${WIDE}`}>Times</span>
        <span className={`${NUMBER} ${WIDE}`}>Read / written</span>
        <span className={NUMBER}>Tokens</span>
      </div>
      {shown.map((day, i) => (
        <DayRow key={day.date} day={day} groups={groups} startsOpen={i === 0} />
      ))}
      {days.length > DAYS_SHOWN && (
        <button
          type="button"
          onClick={() => setShowAll(all => !all)}
          className="w-full border-t border-[var(--cat-border)] px-5 py-3 text-left text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          {showAll ? 'Show fewer days' : `Show all ${countOf(days.length, 'day')}`}
        </button>
      )}
    </div>
  )
}
