'use client'

import { awaitingCount } from '@/features/catalyst/agent-approvals'
import { localToday } from '@/features/catalyst/calendar/calendar-model'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  needsYou,
  openFixes,
  upcoming,
  type NeedItem,
} from '@/features/catalyst/components/agent-page/home/home-model'
import { HomeActivity } from '@/features/catalyst/components/agent-page/home/HomeActivity'
import { HomeActivityChart } from '@/features/catalyst/components/agent-page/home/HomeActivityChart'
import { HomeNeedsYou } from '@/features/catalyst/components/agent-page/home/HomeNeedsYou'
import { HomeUpcoming } from '@/features/catalyst/components/agent-page/home/HomeUpcoming'
import { useAgentActivity } from '@/hooks/useAgentActivity'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useAgentStatus } from '@/hooks/useAgentStatus'
import { usePlanCalendar } from '@/hooks/usePlanCalendar'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

const UPCOMING_SHOWN = 5
const ACTIVITY_SHOWN = 5

interface HomeOverviewProps {
  orgSlug: string
}

function calendarHref(orgSlug: string): string {
  return `/dashboard/${orgSlug}/calendar`
}

/** What needs the owner, counted from approvals, the plan and connected tools. */
function useNeeds(orgSlug: string, tasks: CalendarTask[]): NeedItem[] {
  const approvals = useAgentApprovals(orgSlug)
  const status = useAgentStatus(orgSlug)
  return needsYou({
    draftsToReview: awaitingCount(approvals.pending),
    sitesMissingContact: approvals.needsContact.length,
    websiteFixes: openFixes(tasks),
    // Until the status loads, assume tools are connected rather than flash a prompt.
    toolsConnected: status ? status.connected.length : 1,
  })
}

interface ListsProps {
  coming: CalendarTask[]
  recent: ActivityEntry[]
  today: string
  calendar: string
  onOpenActivity: () => void
}

/** What is coming up beside what just happened; one quiet line when there is neither. */
function Lists({ coming, recent, today, calendar, onOpenActivity }: ListsProps): JSX.Element {
  if (coming.length === 0 && recent.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--cat-border)] px-4 py-3.5 text-center text-[12.5px] text-[var(--cat-ink-3)]">
        Nothing scheduled or done yet. The first plan fills in what is coming up and what the agent
        did.
      </p>
    )
  }
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <HomeUpcoming tasks={coming} today={today} calendarHref={calendar} />
      <HomeActivity entries={recent} onOpenActivity={onOpenActivity} />
    </div>
  )
}

export function HomeOverview({ orgSlug }: HomeOverviewProps): JSX.Element {
  const tasks = usePlanCalendar(orgSlug).plan?.tasks ?? []
  const items = useNeeds(orgSlug, tasks)
  const activity = useAgentActivity(orgSlug)
  const { setTab, setToolsOpen } = useAgentUi()
  const today = localToday()
  const calendar = calendarHref(orgSlug)
  const coming = upcoming(tasks, today, UPCOMING_SHOWN)
  const recent = activity.entries.slice(0, ACTIVITY_SHOWN)
  const open = (item: NeedItem): void => {
    if ('tab' in item.target) return setTab(item.target.tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setToolsOpen(true)
  }
  return (
    <div className="cat-stagger flex w-full flex-col gap-3">
      <section aria-label="Needs you" className="flex flex-col gap-2">
        <h2 className="text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
          Needs you
        </h2>
        <HomeNeedsYou
          items={items}
          hrefFor={item => ('calendar' in item.target ? calendar : null)}
          onOpen={open}
        />
      </section>
      <HomeActivityChart
        entries={activity.entries}
        hasMore={activity.hasMore}
        today={today}
        onOpenActivity={() => setTab('activity')}
      />
      <Lists {...{ coming, recent, today, calendar }} onOpenActivity={() => setTab('activity')} />
    </div>
  )
}
