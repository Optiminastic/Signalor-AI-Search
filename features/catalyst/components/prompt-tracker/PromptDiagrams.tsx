'use client'

import { useMemo, type ReactNode } from 'react'

import { Draw } from '@/features/catalyst/components/Draw'
import { EngineShareBars } from '@/features/catalyst/components/prompt-tracker/EngineShareBars'
import type { DateFilter } from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import { PromptTrendPanel } from '@/features/catalyst/components/prompt-tracker/PromptTrendPanel'
import { VisibilityGauge } from '@/features/catalyst/components/prompt-tracker/VisibilityGauge'
import { engineShares, listChange, listTrend } from '@/features/catalyst/prompt-list-trend'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

interface PanelProps {
  title?: string
  className?: string
  children: ReactNode
}

function Panel({ title, className = '', children }: PanelProps): JSX.Element {
  return (
    <section className={`min-w-0 bg-[var(--cat-card)] px-4 py-4 @3xl:px-5 ${className}`}>
      {title && <h2 className="text-[13px] font-semibold text-[var(--cat-ink)]">{title}</h2>}
      {children}
    </section>
  )
}

interface PromptDiagramsProps {
  /** Prompts the page is about, with every engine's answers. */
  allEngines: TrackedPrompt[]
  /** The same prompts as the picked engine sees them. */
  prompts: TrackedPrompt[]
  date: DateFilter
  engine: string
  onEngine: (engine: string) => void
}

/** AI visibility, its trend and each engine's share, side by side above the table. */
export function PromptDiagrams(props: PromptDiagramsProps): JSX.Element | null {
  const { allEngines, prompts, date, engine, onEngine } = props
  const trend = useMemo(() => listTrend(prompts, date), [prompts, date])
  const shares = useMemo(() => engineShares(allEngines), [allEngines])
  const change = listChange(trend)
  if (shares.every(s => s.answers === 0)) return null
  const mentions = prompts.reduce((sum, p) => sum + p.mentions, 0)
  const answers = prompts.reduce((sum, p) => sum + p.runs, 0)
  return (
    // The 1px gaps show the grid's own colour, which draws the lines between panels.
    <Draw
      name="diagrams"
      className="grid grid-cols-[minmax(0,1fr)] gap-px border-b border-[var(--cat-border)] bg-[var(--cat-border)] @2xl:grid-cols-2 @5xl:grid-cols-[236px_minmax(0,1fr)_330px]"
    >
      <Panel title="AI visibility">
        <VisibilityGauge mentions={mentions} answers={answers} change={change} />
      </Panel>
      <Panel className="@2xl:order-last @2xl:col-span-2 @5xl:order-none @5xl:col-span-1">
        <PromptTrendPanel trend={trend} change={change} />
      </Panel>
      <Panel title="By AI engine">
        <EngineShareBars shares={shares} engine={engine} onEngine={onEngine} />
      </Panel>
    </Draw>
  )
}
