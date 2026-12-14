'use client'

import { awaitingCount } from '@/features/catalyst/agent-approvals'
import { localToday } from '@/features/catalyst/calendar/calendar-model'
import {
  needsYou,
  openFixes,
  upcoming,
  type NeedItem,
} from '@/features/catalyst/components/agent-page/home/home-model'
import { HomeActivity } from '@/features/catalyst/components/agent-page/home/HomeActivity'
import { HomeNeedsYou } from '@/features/catalyst/components/agent-page/home/HomeNeedsYou'
import { HomeUpcoming } from '@/features/catalyst/components/agent-page/home/HomeUpcoming'
import { useAgentActivity } from '@/hooks/useAgentActivity'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useAgentStatus } from '@/hooks/useAgentStatus'
import { usePlanCalendar } from '@/hooks/usePlanCalendar'

const UPCOMING_SHOWN = 5
const ACTIVITY_SHOWN = 5

interface HomeOverviewProps {
  orgSlug: string
}

function links(orgSlug: string): { board: (tab: string) => string; calendar: string } {
  const agent = `/dashboard/${orgSlug}/agent-mode`
  return { board: tab => `${agent}?tab=${tab}`, calendar: `/dashboard/${orgSlug}/calendar` }
}

/** The brand at a glance under the composer: what needs the owner, what is next, what just happened. */
export function HomeOverview({ orgSlug }: HomeOverviewProps): JSX.Element {
  const approvals = useAgentApprovals(orgSlug)
  const tasks = usePlanCalendar(orgSlug).plan?.tasks ?? []
  const status = useAgentStatus(orgSlug)
  const activity = useAgentActivity(orgSlug)
  const today = localToday()
  const href = links(orgSlug)
  const items = needsYou({
    draftsToReview: awaitingCount(approvals.pending),
    sitesMissingContact: approvals.needsContact.length,
    websiteFixes: openFixes(tasks),
    // Until the status loads, assume tools are connected rather than flash a prompt.
    toolsConnected: status ? status.connected.length : 1,
  })
  const hrefFor = (item: NeedItem): string =>
    'tab' in item.target ? href.board(item.target.tab) : href.calendar
  return (
    <div className="cat-stagger flex w-full flex-col gap-3">
      <section aria-label="Needs you" className="flex flex-col gap-2">
        <h2 className="text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
          Needs you
        </h2>
        <HomeNeedsYou items={items} hrefFor={hrefFor} />
      </section>
      <div className="grid gap-3 md:grid-cols-2">
        <HomeUpcoming
          tasks={upcoming(tasks, today, UPCOMING_SHOWN)}
          today={today}
          calendarHref={href.calendar}
        />
        <HomeActivity
          entries={activity.entries.slice(0, ACTIVITY_SHOWN)}
          activityHref={href.board('activity')}
        />
      </div>
    </div>
  )
}
