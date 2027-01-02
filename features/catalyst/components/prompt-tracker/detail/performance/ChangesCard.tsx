'use client'

import { useState } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { shortDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import type { OpenAnswer } from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import {
  PerformanceCard,
  type InfoEntry,
} from '@/features/catalyst/components/prompt-tracker/detail/performance/PerformanceCard'
import {
  answerChanges,
  canCompare,
  unchangedNote,
  type AnswerChange,
} from '@/features/catalyst/prompt-changes'
import type { EngineRow } from '@/features/catalyst/prompt-performance'

const FIRST_SHOWN = 6

const INFO: InfoEntry[] = [
  { term: 'How we count', text: 'We compare each engine’s response with its response before it.' },
  {
    term: 'Good to know',
    text: 'AI responses vary from one time to the next, so one change alone may not be a trend.',
  },
  {
    term: 'Where this comes from',
    text: '"See response" opens that exact response in the Overview tab.',
  },
]

function Arrow({ better }: { better: boolean }): JSX.Element {
  return (
    <span
      role="img"
      aria-label={better ? 'Better' : 'Worse'}
      className={`text-[10px] ${better ? 'text-[#15803d] dark:text-[#4ade80]' : 'text-[#b91c1c] dark:text-[#f87171]'}`}
    >
      {better ? '▲' : '▼'}
    </span>
  )
}

function Row({ change, onOpen }: { change: AnswerChange; onOpen: OpenAnswer }): JSX.Element {
  return (
    <li className="flex items-center gap-3 border-t border-[var(--cat-border)] py-2.5 text-[12.5px]">
      <span className="w-12 shrink-0 text-[var(--cat-ink-3)] tabular-nums">
        {shortDate(change.time)}
      </span>
      <EngineLogo name={change.label} size={16} />
      <Arrow better={change.better} />
      <span className="min-w-0 flex-1 text-[var(--cat-ink)]">
        {change.label} {change.text}
      </span>
      <button type="button" onClick={() => onOpen(change)} className={LINK}>
        See response
      </button>
    </li>
  )
}

function emptyText(rows: EngineRow[]): string {
  return canCompare(rows)
    ? 'Nothing changed for you in this date range.'
    : 'There is one response per engine so far. Changes show up after the next run.'
}

interface ShowAllProps {
  all: boolean
  count: number
  onToggle: () => void
}

function ShowAll({ all, count, onToggle }: ShowAllProps): JSX.Element {
  return (
    <button type="button" onClick={onToggle} className={`${LINK} my-2 self-start`}>
      {all ? 'Show fewer' : `Show all ${count} changes`}
    </button>
  )
}

/** What moved for you from one answer to the next. */
export function ChangesCard({
  rows,
  onOpenAnswer,
}: {
  rows: EngineRow[]
  onOpenAnswer: OpenAnswer
}): JSX.Element {
  const [all, setAll] = useState(false)
  const changes = answerChanges(rows)
  const note = changes.length > 0 ? unchangedNote(rows, changes) : ''
  return (
    <PerformanceCard
      title="What changed in the responses"
      note="Each response compared with the same engine’s response before it, newest first."
      info={INFO}
      short={changes.length === 0}
    >
      {changes.length === 0 && (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">{emptyText(rows)}</p>
      )}
      <ul>
        {(all ? changes : changes.slice(0, FIRST_SHOWN)).map(change => (
          <Row key={`${change.key}-${change.engine}`} change={change} onOpen={onOpenAnswer} />
        ))}
      </ul>
      {changes.length > FIRST_SHOWN && (
        <ShowAll all={all} count={changes.length} onToggle={() => setAll(cur => !cur)} />
      )}
      {note && (
        <p className="mt-auto border-t border-[var(--cat-border)] pt-3 text-[12px] text-[var(--cat-ink-3)]">
          {note}
        </p>
      )}
    </PerformanceCard>
  )
}
