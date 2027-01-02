'use client'

import { useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import type { OpenAnswer } from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import {
  PerformanceCard,
  type InfoEntry,
} from '@/features/catalyst/components/prompt-tracker/detail/performance/PerformanceCard'
import { RivalBar } from '@/features/catalyst/components/prompt-tracker/detail/performance/RivalBar'
import type { RivalRow } from '@/features/catalyst/prompt-performance'
import { brandColor } from '@/features/catalyst/prompt-trend'
import { useBrandPath } from '@/hooks/useBrandPath'

const FIRST_SHOWN = 3

const INFO: InfoEntry[] = [
  {
    term: 'How we count',
    text: 'In each response we look at whose name appears first, yours or the competitor’s. If only one is named, that one comes first.',
  },
  {
    term: 'Why it can differ from "Mentioned you"',
    text: 'Here a name anywhere in the response counts, for you and for competitors alike.',
  },
  {
    term: 'Where this comes from',
    text: 'The text of these responses, checked for the competitors on your Competitors page.',
  },
]

function Key({ color, label }: { color: string; label: string }): JSX.Element {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />
      {label}
    </span>
  )
}

function Legend({ rows }: { rows: RivalRow[] }): JSX.Element {
  const share = 100 / rows.length
  const stops = rows.map((r, i) => `${brandColor(r.brand)} ${i * share}% ${(i + 1) * share}%`)
  return (
    <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--cat-border)] pt-3 text-[12px] text-[var(--cat-ink-3)]">
      <Key color={brandColor(0)} label="You come first" />
      <Key color={`linear-gradient(90deg, ${stops.join(', ')})`} label="Competitor comes first" />
      <Key color="var(--cat-track)" label="Neither is mentioned" />
    </p>
  )
}

function NoRivals(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <p className="text-[12.5px] text-[var(--cat-ink-3)]">
      You don’t track any competitors yet.{' '}
      <TransitionLink href={`${brandPath('visibility')}?tab=competitors`} className={LINK}>
        Add competitors
      </TransitionLink>
    </p>
  )
}

interface ShowAllProps {
  all: boolean
  count: number
  onToggle: () => void
}

function ShowAll({ all, count, onToggle }: ShowAllProps): JSX.Element {
  return (
    <button type="button" onClick={onToggle} className={`${LINK} mb-3 self-start`}>
      {all ? 'Show fewer' : `Show all ${count} competitors`}
    </button>
  )
}

function barNote(rivals: number, answers: number): string {
  if (rivals === 0) return 'Compares you with the competitors you track.'
  return answers === 1 ? 'Based on one response.' : `Each bar is the same ${answers} responses.`
}

interface RivalsCardProps {
  rows: RivalRow[]
  answers: number
  onOpenAnswer: OpenAnswer
}

/** Who AI names first, you or each competitor. */
export function RivalsCard({ rows, answers, onOpenAnswer }: RivalsCardProps): JSX.Element {
  const [all, setAll] = useState(false)
  const [opened, setOpened] = useState<number | null>(null)
  const toggle = (brand: number): void => setOpened(cur => (cur === brand ? null : brand))
  const shown = all ? rows : rows.slice(0, FIRST_SHOWN)
  return (
    <PerformanceCard
      title="Who AI mentions first: you or a competitor"
      note={barNote(rows.length, answers)}
      info={INFO}
      short={rows.length === 0}
    >
      {rows.length === 0 ? (
        <NoRivals />
      ) : (
        <>
          <ul>
            {shown.map(row => (
              <RivalBar
                key={row.brand}
                row={row}
                open={opened === row.brand}
                onToggle={() => toggle(row.brand)}
                onOpenAnswer={onOpenAnswer}
              />
            ))}
          </ul>
          {rows.length > FIRST_SHOWN && (
            <ShowAll all={all} count={rows.length} onToggle={() => setAll(cur => !cur)} />
          )}
          <Legend rows={shown} />
        </>
      )}
    </PerformanceCard>
  )
}
