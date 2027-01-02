'use client'

import Link from 'next/link'

import { DataState } from '@/features/catalyst/components/DataState'
import { AnswerProgress } from '@/features/catalyst/components/overview/AnswerProgress'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { PromptList } from '@/features/catalyst/components/overview/PromptList'
import { PromptsSkeleton } from '@/features/catalyst/components/overview/skeletons/PromptsSkeleton'
import { engineColor } from '@/features/catalyst/constants'
import {
  answerBars,
  averagePosition,
  STRONG_AT,
  type PromptEntry,
} from '@/features/catalyst/overview-prompts'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { PromptsView } from '@/hooks/useOverviewData'
import { useReveal } from '@/hooks/useReveal'
import { ArrowRight, Crosshair, MessageSquareText } from '@/lib/icons'

const HELP = `Each tracked prompt is checked on every AI engine. Strong: named in ${STRONG_AT}% or more of its responses; partial: named sometimes; not named: never. Position is where you appear, on average, when named.`
/** The headline share stays in the page's ink; engine colours carry the bar. */
const ACCENT = 'text-[var(--cat-ink)]'

function Heading({ total }: { total: number }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="flex items-start justify-between gap-3">
      <h2
        id="overview-prompts-heading"
        className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
      >
        Prompt performance
        <InfoTip text={HELP} />
      </h2>
      {total > 0 && (
        <Link
          href={`${brandPath('visibility')}?tab=prompts`}
          className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          All {total} prompts
          <ArrowRight size={14} strokeWidth={2} />
        </Link>
      )}
    </div>
  )
}

interface TileProps {
  icon: typeof Crosshair
  value: string
  label: string
}

/** A small tinted tile: icon, value, label. */
function Tile({ icon: Icon, value, label }: TileProps): JSX.Element {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl bg-[var(--cat-hover)] px-3 py-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--cat-card)] text-[var(--cat-ink-2)]">
        <Icon size={15} strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="text-[15px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
          {value}
        </p>
        <p className="mt-1 truncate text-[11.5px] text-[var(--cat-ink-3)]">{label}</p>
      </div>
    </div>
  )
}

/** The headline share on the left, average position and prompts named as tiles on the right. */
function TopStats({ prompts, named }: { prompts: PromptEntry[]; named: number }): JSX.Element {
  const share = prompts.length ? Math.round((named / prompts.length) * 100) : 0
  const position = averagePosition(prompts)
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p
          className={`text-[40px] leading-none font-semibold tracking-tight tabular-nums ${ACCENT}`}
        >
          {share}
          <span className="ml-0.5 text-[20px]">%</span>
        </p>
        <p className="mt-1.5 text-[12px] text-[var(--cat-ink-3)]">
          of your tracked prompts name you
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Tile
          icon={Crosshair}
          value={position === null ? '-' : `#${position}`}
          label="Average position"
        />
        <Tile icon={MessageSquareText} value={`${named}/${prompts.length}`} label="Prompts named" />
      </div>
    </div>
  )
}

/** Your tracked prompts: the headline share, every AI answer as a bar, and your best prompts. */
interface PromptPerformanceCardProps {
  prompts: PromptsView
  /** Engines in the engine card's order, so each keeps the same colour in both cards. */
  engineOrder: string[]
}

export function PromptPerformanceCard({
  prompts,
  engineOrder,
}: PromptPerformanceCardProps): JSX.Element {
  // Fixed per engine (not per rank), so the bar matches the engine card on every brand.
  const colorOf = (engine: string): string =>
    engineColor(engine, prompts.data.engines.indexOf(engine))
  const { prompts: list, named, engines } = prompts.data
  const reveal = useReveal<HTMLElement>('prompts', !prompts.isLoading && list.length > 0)
  return (
    <section
      {...reveal}
      aria-labelledby="overview-prompts-heading"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading total={list.length} />
      <DataState
        isLoading={prompts.isLoading}
        skeleton={<PromptsSkeleton />}
        isError={prompts.isError}
        isEmpty={list.length === 0}
        emptyTitle="No tracked prompts yet"
        emptyHint="Prompts appear here once your first analysis has run."
      >
        <TopStats prompts={list} named={named} />
        <AnswerProgress bars={answerBars(prompts.data, engineOrder)} colorOf={colorOf} />
        <PromptList prompts={list} engines={engines} />
      </DataState>
    </section>
  )
}
