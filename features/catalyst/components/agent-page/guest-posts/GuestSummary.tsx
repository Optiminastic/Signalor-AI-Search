'use client'

import { CircleCheck, Globe, MessageSquareReply, Send } from 'lucide-react'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  countOf,
  total,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Donut } from '@/features/catalyst/components/agent-page/charts/Donut'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import {
  capSplit,
  pipelineSplit,
  pitchStats,
  sourceSplit,
} from '@/features/catalyst/components/agent-page/guest-posts/guest-posts-model'
import { BLUE, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { GuestPostsReport, GuestSite } from '@/lib/api/agent-mode-guest-posts'

interface GuestSummaryProps {
  report: GuestPostsReport
}

const FIGURE = 'text-[22px] font-bold tracking-tight text-[var(--cat-ink)] tabular-nums'
const ASIDE = 'shrink-0 text-[13px] text-[var(--cat-ink-2)]'

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many
}

function foundNote(report: GuestPostsReport): string {
  if (report.lastFound === null) return 'in this month\u2019s plan'
  return `${String(report.lastFound)} new in the last search`
}

interface StatsProps {
  report: GuestPostsReport
  pipeline: Slice[]
}

/** The four headline figures: sites found, what waits for the owner, pitches and replies. */
function Stats({ report, pipeline }: StatsProps): JSX.Element {
  const { setTab } = useAgentUi()
  const pitches = pitchStats(report.sites)
  const waiting = countOf(pipeline, 'needs_you')
  const found = report.sites.length
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'Sites found', value: String(found), icon: Globe, color: BLUE }}
        note={foundNote(report)}
      />
      <StatTile
        {...{ label: 'Waiting for you', value: String(waiting), icon: CircleCheck, color: YELLOW }}
        note={plural(waiting, 'site needs your review', 'sites need your review')}
        onOpen={() => setTab('approvals')}
      />
      <StatTile
        {...{ label: 'Pitches sent', value: String(pitches.sent), icon: Send, color: PURPLE }}
        note={`${String(pitches.followUps)} ${plural(pitches.followUps, 'follow-up', 'follow-ups')} sent`}
      />
      <StatTile
        {...{ label: 'Editor replies', value: String(pitches.replies), icon: MessageSquareReply }}
        color={GREEN}
        note={pitches.sent > 0 ? `${String(pitches.replyRate)}% of pitches` : 'no pitches sent yet'}
      />
    </div>
  )
}

/** Where every site of the month stands: one coloured tick meter and its key. */
function PipelineCard({ pipeline }: { pipeline: Slice[] }): JSX.Element {
  const sites = total(pipeline)
  return (
    <ChartCard
      title="Pitch pipeline"
      note="Where each site stands, furthest along first"
      aside={
        <p className={ASIDE}>
          <span className={FIGURE}>{sites}</span> {plural(sites, 'site', 'sites')}
        </p>
      }
    >
      <SplitTicks slices={pipeline} />
      <div className="mt-4">
        <Legend slices={pipeline} columns={2} />
      </div>
    </ChartCard>
  )
}

/** How the agent found this month's sites, as a ring with its key. */
function SourceCard({ sites }: { sites: GuestSite[] }): JSX.Element {
  const sources = sourceSplit(sites)
  return (
    <ChartCard title="How the sites were found" note="Sites AI answers already cite matter most">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <Donut
          slices={sources}
          value={String(total(sources))}
          caption={plural(total(sources), 'site', 'sites')}
        />
        <div className="min-w-40 flex-1">
          <Legend slices={sources} />
        </div>
      </div>
    </ChartCard>
  )
}

/** The monthly limit, one tick per site the plan can hold. */
function CapCard({ report }: GuestSummaryProps): JSX.Element {
  const cap = capSplit(report.sites, report.monthlyCap)
  return (
    <ChartCard
      title="Monthly limit"
      note="Every site in the plan counts, skipped ones too"
      aside={
        <p className={ASIDE}>
          <span className={FIGURE}>{countOf(cap, 'used')}</span> of {report.monthlyCap}
        </p>
      }
    >
      <SplitTicks slices={cap} ticks={total(cap)} />
      <div className="mt-4">
        <Legend slices={cap} />
      </div>
    </ChartCard>
  )
}

/**
 * The Guest posts tab at a glance: sites found, what waits for the owner, pitches
 * and replies, then the pipeline, where the sites came from and the monthly limit.
 * Every figure is counted from the sites the tab already lists.
 */
export function GuestSummary({ report }: GuestSummaryProps): JSX.Element | null {
  if (report.sites.length === 0) return null
  const pipeline = pipelineSplit(report.sites)
  return (
    <div className="flex flex-col gap-2">
      <Stats report={report} pipeline={pipeline} />
      <PipelineCard pipeline={pipeline} />
      <div className="grid gap-2 lg:grid-cols-2">
        <SourceCard sites={report.sites} />
        {report.monthlyCap > 0 && <CapCard report={report} />}
      </div>
    </div>
  )
}
