import { Eye, MessagesSquare, Target, Trophy } from 'lucide-react'

import {
  countOf,
  share,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Donut } from '@/features/catalyst/components/agent-page/charts/Donut'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import { PlatformMark } from '@/features/catalyst/components/agent-page/prompts/PlatformMark'
import { PLATFORM_META } from '@/features/catalyst/components/agent-page/prompts/platforms'
import {
  biggestGap,
  gapOf,
  platformPresence,
  promptSplit,
  resultTotals,
  strongestPlatform,
  type PlatformPresence,
} from '@/features/catalyst/components/agent-page/prompts/prompt-presence-model'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BLUE, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { PromptPresenceReport } from '@/lib/api/agent-mode-prompt-presence'

interface PromptSummaryProps {
  report: PromptPresenceReport
}

const NONE = 'None yet'

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many
}

function presentShare(split: Slice[]): number {
  const present = split.find(slice => slice.key === 'present')
  return present ? share(present, split) : 0
}

interface StatsProps {
  report: PromptPresenceReport
  rows: PlatformPresence[]
  split: Slice[]
}

/** The four headline figures: prompts checked, how often the brand appears, best platform, biggest gap. */
function Stats({ report, rows, split }: StatsProps): JSX.Element {
  const checked = report.prompts.length
  const best = strongestPlatform(rows)
  const gap = biggestGap(rows)
  const open = gap ? gapOf(gap) : 0
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'Prompts checked', value: String(checked), icon: MessagesSquare, color: BLUE }}
        note={`of ${String(report.trackedPrompts)} tracked`}
      />
      <StatTile
        {...{ label: 'You appear in', value: `${String(presentShare(split))}%`, icon: Eye }}
        color={GREEN}
        note={`${String(countOf(split, 'present'))} of ${String(checked)} prompts`}
      />
      <StatTile
        {...{ label: 'Strongest platform', icon: Trophy, color: PURPLE }}
        value={best ? PLATFORM_META[best.platform].name : NONE}
        note={best ? `in ${String(best.share)}% of prompts there` : 'not mentioned anywhere yet'}
      />
      <StatTile
        {...{ label: 'Biggest gap', icon: Target, color: YELLOW }}
        value={gap ? PLATFORM_META[gap.platform].name : NONE}
        note={
          gap
            ? `${String(open)} ${plural(open, 'prompt', 'prompts')} without you`
            : 'you appear everywhere'
        }
      />
    </div>
  )
}

/** One platform: its mark and name, the share of its prompts with the brand, and the counts. */
function PlatformRow({ row }: { row: PlatformPresence }): JSX.Element {
  const found = row.discussed > 0
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="flex w-24 shrink-0 items-center gap-2 text-[12.5px] font-medium text-[var(--cat-ink)]">
        <PlatformMark platform={row.platform} />
        {PLATFORM_META[row.platform].name}
      </span>
      <TickBar value={row.share} color={GREEN} showValue={found} />
      <span className="ml-auto text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
        {found
          ? `${String(row.present)} of ${String(row.discussed)} prompts · ${String(row.results)} ${plural(row.results, 'result', 'results')}`
          : 'Nothing found'}
      </span>
    </li>
  )
}

function PlatformCard({ report, rows }: Omit<StatsProps, 'split'>): JSX.Element {
  const totals = resultTotals(report.prompts)
  return (
    <ChartCard
      title="Where you show up"
      note={`${String(totals.mentions)} of ${String(totals.results)} results found mention you`}
    >
      <ul className="flex flex-col gap-3">
        {rows.map(row => (
          <PlatformRow key={row.platform} row={row} />
        ))}
      </ul>
    </ChartCard>
  )
}

function SplitCard({ split }: { split: Slice[] }): JSX.Element {
  return (
    <ChartCard title="Prompts with you in the conversation" note="On at least one platform">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <Donut slices={split} value={`${String(presentShare(split))}%`} caption="of prompts" />
        <div className="min-w-40 flex-1">
          <Legend slices={split} />
        </div>
      </div>
    </ChartCard>
  )
}

/**
 * The Prompts tab at a glance: how many prompts were checked, in how many the brand
 * appears, and platform by platform where it shows up and where it is missing.
 * Every figure is counted from the results the tab already lists.
 */
export function PromptSummary({ report }: PromptSummaryProps): JSX.Element | null {
  if (report.prompts.length === 0) return null
  const rows = platformPresence(report.prompts)
  const split = promptSplit(report.prompts)
  return (
    <div className="flex flex-col gap-2">
      <Stats {...{ report, rows, split }} />
      <div className="grid gap-2 lg:grid-cols-2">
        <PlatformCard report={report} rows={rows} />
        <SplitCard split={split} />
      </div>
    </div>
  )
}
