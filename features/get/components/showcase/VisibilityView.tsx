import { EngineVisibilityCard } from '@/features/catalyst/components/overview/EngineVisibilityCard'
import { ErrorsCard } from '@/features/catalyst/components/overview/ErrorsCard'
import { KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import { LeaderboardCard } from '@/features/catalyst/components/overview/LeaderboardCard'
import { PromptPerformanceCard } from '@/features/catalyst/components/overview/PromptPerformanceCard'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { SentimentCard } from '@/features/catalyst/components/overview/SentimentCard'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { DEFAULT_RANGE_DAYS, RANGE_OPTIONS } from '@/features/catalyst/overview-range'
import { CalendarDays, Download, RotateCw } from '@/lib/icons'

import { GET_SIGN_UP_HREF } from '../../constants'
import { ButtonBeam } from '../ButtonBeam'

import {
  SAMPLE_PROMPTS,
  SAMPLE_SENTIMENT,
  SAMPLE_SITE_ERRORS,
  sampleKpis,
  sampleTrend,
} from './dashboard/dashboard-data'
import { DashPageHeader } from './dashboard/DashPageHeader'
import { PillarsCard } from './dashboard/PillarsCard'

const KPIS = sampleKpis()
const TREND = sampleTrend()

function keepRange(): void {
  // The showcase is a picture of the dashboard: its controls do nothing.
}

function Toolbar(): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Segmented
        options={[...RANGE_OPTIONS]}
        value={DEFAULT_RANGE_DAYS}
        onChange={keepRange}
        label="Time range for the key numbers"
      />
      <span className="hidden items-center gap-1.5 text-[12.5px] text-[var(--cat-ink-3)] @[640px]:inline-flex">
        <CalendarDays size={14} strokeWidth={2} />
        Compared with the previous analysis
      </span>
      <span className="hidden h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] @[640px]:inline-flex">
        <Download size={15} strokeWidth={2} />
        Export data
      </span>
      {/* PrimaryButton's look. Its own beam follows the device's theme, which the server
          cannot know, so the page would be drawn twice. */}
      <ButtonBeam>
        <span className="auth-cta-btn inline-flex h-[34px] items-center gap-2 rounded-lg px-3.5 text-[13px] font-semibold whitespace-nowrap">
          <RotateCw size={16} strokeWidth={2.2} />
          Re-analyze
        </span>
      </ButtonBeam>
    </div>
  )
}

const ENGINE_ORDER = TREND.engines.map(entry => entry.engine)

/** The six headline numbers: one row on the wide screen, as in the dashboard. */
function KpiRow(): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-border)] @[640px]:grid-cols-6">
      {KPIS.map(kpi => (
        <KpiTile
          key={kpi.key}
          kpi={kpi}
          integrationsHref={GET_SIGN_UP_HREF}
          source={{ ...kpiSource(kpi.key), href: GET_SIGN_UP_HREF }}
        />
      ))}
    </div>
  )
}

/** The dashboard's Overview, built from its own cards and filled with example numbers. */
export function VisibilityView(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <DashPageHeader
        title="Overview"
        text="How AI engines see Northwind · last analysed today"
        toolbar={<Toolbar />}
      />
      <KpiRow />
      <div className="grid gap-4 @[640px]:grid-cols-3">
        <PillarsCard />
        <LeaderboardCard trend={TREND} manageable={false} />
        <ErrorsCard state={SAMPLE_SITE_ERRORS} />
      </div>
      <div className="grid gap-4 @[640px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,5fr)]">
        <EngineVisibilityCard trend={TREND} />
        <SentimentCard sentiment={SAMPLE_SENTIMENT} />
        <PromptPerformanceCard prompts={SAMPLE_PROMPTS} engineOrder={ENGINE_ORDER} />
      </div>
    </div>
  )
}
