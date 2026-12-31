'use client'

import {
  IconBugFilled,
  IconChessFilled,
  IconCoinPoundFilled,
  IconEyeFilled,
  IconKeyFilled,
  IconMessageFilled,
  type TablerIcon,
} from '@tabler/icons-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { ComponentType } from 'react'

import { AccessGate } from '@/features/catalyst/components/access/AccessGate'
import { AiMentionsView } from '@/features/catalyst/components/ai-mentions/AiMentionsView'
import { CitedUrlsView } from '@/features/catalyst/components/cited-urls/CitedUrlsView'
import { CompetitorsView } from '@/features/catalyst/components/competitors/CompetitorsView'
import { CrawlerLogsView } from '@/features/catalyst/components/crawlers/CrawlerLogsView'
import { InsightsView } from '@/features/catalyst/components/insights/InsightsView'
import { KeywordsView } from '@/features/catalyst/components/keywords/KeywordsView'
import { OutcomesActionsView } from '@/features/catalyst/components/outcomes/OutcomesActionsView'
import { OutcomesBacklinksView } from '@/features/catalyst/components/outcomes/OutcomesBacklinksView'
import { PromptTrackerView } from '@/features/catalyst/components/prompt-tracker/PromptTrackerView'
import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'
import { BRAND_SOFT, BRAND_STRONG } from '@/features/catalyst/constants'
import { useBrandPath } from '@/hooks/useBrandPath'

interface MonitoringView {
  key: string
  label: string
  /** Its name in the server's access map: what an unpaid account may see of it. */
  section: string
  View: ComponentType
}

interface MonitoringGroup {
  key: string
  label: string
  icon: TablerIcon
  views: MonitoringView[]
}

/**
 * Five tabs, grouped by the question each answers, with the old nine surfaces
 * kept as sub-views. Nine top-level tabs made the bar scroll and gave equal
 * weight to a daily surface (Prompts) and a rarely-opened one (SiteOne).
 *
 * Prompts leads because it is what the section is for: everything else explains
 * why a prompt is won or lost.
 */
const GROUPS: MonitoringGroup[] = [
  {
    key: 'prompts',
    label: 'Prompts',
    icon: IconMessageFilled,
    views: [{ key: 'prompts', label: 'Prompts', section: 'prompts', View: PromptTrackerView }],
  },
  {
    // Where the brand ranks on Google for each keyword it tracks.
    key: 'keywords',
    label: 'Keywords',
    icon: IconKeyFilled,
    views: [{ key: 'keywords', label: 'Keywords', section: 'keywords', View: KeywordsView }],
  },
  {
    key: 'visibility',
    label: 'Visibility',
    icon: IconEyeFilled,
    views: [
      // The pages AI cites, page by page (pre-launch audit #05). Old ?view=intel
      // links (the retired Market Intel view) land here.
      { key: 'cited-urls', label: 'Cited URLs', section: 'cited_urls', View: CitedUrlsView },
      { key: 'insights', label: 'Trends', section: 'trends', View: InsightsView },
    ],
  },
  {
    key: 'website',
    label: 'Website',
    icon: IconBugFilled,
    // Key kept as 'crawlers' so existing links still open it.
    views: [
      { key: 'crawlers', label: 'AI readiness', section: 'ai_readiness', View: CrawlerLogsView },
    ],
  },
  {
    // Its own tab (audit #06), no longer under Visibility.
    key: 'competitors',
    label: 'Competitors',
    icon: IconChessFilled,
    views: [
      { key: 'competitors', label: 'Competitors', section: 'competitors', View: CompetitorsView },
    ],
  },
  {
    // What each action caused: the Signals epic (ranking-be/.planning/epics/signals.md).
    key: 'outcomes',
    label: 'Outcomes',
    icon: IconCoinPoundFilled,
    views: [
      { key: 'actions', label: 'Actions', section: 'actions', View: OutcomesActionsView },
      { key: 'backlinks', label: 'Backlinks', section: 'backlinks', View: OutcomesBacklinksView },
      { key: 'ai-mentions', label: 'AI mentions', section: 'ai_mentions', View: AiMentionsView },
    ],
  },
]

interface Selection {
  group: MonitoringGroup
  view: MonitoringView
}

/** Removed sub-views and where their old links go: Health (`siteone`) is now AI readiness. */
const MOVED: Record<string, string> = { siteone: 'crawlers' }

/** The group holding a sub-view with this key, e.g. 'insights' -> Visibility. */
function findView(key: string | null): Selection | null {
  for (const group of GROUPS) {
    const view = group.views.find(v => v.key === (MOVED[key ?? ''] ?? key))
    if (view) return { group, view }
  }
  return null
}

/**
 * Resolve `?tab=` + `?view=`. Old links still work: an unknown tab is looked up
 * among the sub-views (`?tab=insights`), and a sub-view that moved to another
 * group is followed there (`?tab=visibility&view=competitors`).
 */
export function resolve(tab: string | null, view: string | null): Selection {
  const group = GROUPS.find(g => g.key === tab)
  if (group) {
    const inGroup = group.views.find(v => v.key === view)
    if (inGroup) return { group, view: inGroup }
    return findView(view) ?? { group, view: group.views[0] }
  }
  return findView(tab) ?? { group: GROUPS[0], view: GROUPS[0].views[0] }
}

function GroupTabs({ active }: { active: MonitoringGroup }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--cat-border)]">
      {GROUPS.map(group => {
        const on = group.key === active.key
        return (
          <Link
            key={group.key}
            href={`${brandPath('visibility')}?tab=${group.key}`}
            className={`-mb-px ${TAB_FOCUS} flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13px] font-medium transition-colors ${
              on
                ? 'border-[#e04a3d] text-[var(--cat-ink)]'
                : 'border-transparent text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
            }`}
          >
            <group.icon size={15} />
            {group.label}
          </Link>
        )
      })}
    </div>
  )
}

/**
 * Sub-nav for groups holding more than one surface.
 *
 * Brand-soft chips, the app's active-item affordance (sidebar nav, task status
 * pills) — deliberately NOT the segmented track control, which this dashboard
 * uses for filters (date range, series toggle) and would read as one here.
 */
function ViewTabs({
  group,
  active,
}: {
  group: MonitoringGroup
  active: MonitoringView
}): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="mt-3 flex shrink-0 items-center gap-1 overflow-x-auto">
      {group.views.map(view => {
        const on = view.key === active.key
        return (
          <Link
            key={view.key}
            href={`${brandPath('visibility')}?tab=${group.key}&view=${view.key}`}
            className={`rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap transition-colors ${TAB_FOCUS} ${
              on ? 'font-semibold' : 'font-medium hover:bg-[var(--cat-hover)]'
            }`}
            style={
              on ? { background: BRAND_SOFT, color: BRAND_STRONG } : { color: 'var(--cat-ink-2)' }
            }
          >
            {view.label}
          </Link>
        )
      })}
    </div>
  )
}

/** Tabbed Signals surface — every view stays linkable via `?tab=` / `?view=`. */
export function MonitoringTabs(): JSX.Element {
  const params = useSearchParams()
  const { group, view } = resolve(params.get('tab'), params.get('view'))
  const ActiveView = view.View

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <GroupTabs active={group} />
      {group.views.length > 1 && <ViewTabs group={group} active={view} />}
      <div className="mt-3 flex min-h-0 flex-1 flex-col">
        <AccessGate section={view.section} label={view.label}>
          <ActiveView />
        </AccessGate>
      </div>
    </div>
  )
}
