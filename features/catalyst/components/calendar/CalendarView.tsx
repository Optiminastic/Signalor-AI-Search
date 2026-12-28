'use client'

import { withArticles } from '@/features/catalyst/calendar/article-events'
import { localToday } from '@/features/catalyst/calendar/calendar-model'
import { viewTitle } from '@/features/catalyst/calendar/calendar-view-model'
import { AgentNotStarted } from '@/features/catalyst/components/calendar/AgentNotStarted'
import { CalendarArticleActions } from '@/features/catalyst/components/calendar/CalendarArticleActions'
import { CalendarBoard } from '@/features/catalyst/components/calendar/CalendarBoard'
import { CalendarHeader } from '@/features/catalyst/components/calendar/CalendarHeader'
import { DataState } from '@/features/catalyst/components/DataState'
import { CalendarSkeleton } from '@/features/catalyst/components/skeletons/CalendarSkeleton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useArticleCalendar } from '@/hooks/useArticleCalendar'
import { useBrandPath } from '@/hooks/useBrandPath'
import {
  useCalendarRoutines,
  usePlanCalendar,
  type PlanCalendarState,
} from '@/hooks/usePlanCalendar'
import type { PlanCalendar } from '@/lib/api/agent-mode-calendar'
import type { ArticleCalendarItem } from '@/lib/api/content-calendar'

const EMPTY_TITLE = 'No month plan right now'
const EMPTY_HINT =
  'The Growth Agent builds a new month plan automatically once your site analysis is done, and again when each month ends. You can also plan your own articles above.'

function ErrorLine({ message }: { message: string }): JSX.Element {
  return (
    <p role="alert" className="text-[12.5px] text-[#b42318] dark:text-[#f87171]">
      {message}
    </p>
  )
}

interface BoardAreaProps {
  orgSlug: string
  runSlug: string | null
  today: string
}

interface CalendarData extends PlanCalendarState {
  items: ArticleCalendarItem[]
  merged: PlanCalendar | null
  loading: boolean
}

function useCalendarData({ orgSlug, runSlug, today }: BoardAreaProps): CalendarData {
  const planState = usePlanCalendar(orgSlug)
  const articles = useArticleCalendar(runSlug, today)
  const items = articles.data ?? []
  return {
    ...planState,
    items,
    merged: withArticles(planState.plan, items, today),
    loading: planState.isLoading || articles.isLoading,
  }
}

interface BoardAreaRenderProps {
  data: CalendarData
  orgSlug: string
  runSlug: string | null
}

function BoardArea({ data, orgSlug, runSlug }: BoardAreaRenderProps): JSX.Element {
  const brandPath = useBrandPath()
  const routines = useCalendarRoutines(orgSlug)
  return (
    <DataState
      isLoading={data.loading}
      skeleton={<CalendarSkeleton />}
      isEmpty={!data.merged}
      emptyTitle={data.error ?? EMPTY_TITLE}
      emptyHint={data.error ? '' : EMPTY_HINT}
    >
      {data.merged && (
        <CalendarBoard
          orgSlug={orgSlug}
          plan={data.merged}
          actions={{ busyTaskId: data.busyTaskId, onSetStatus: data.setStatus }}
          routines={routines}
          articles={{ slug: runSlug ?? '', items: data.items }}
          links={{
            approvalsHref: `${brandPath('agent-mode')}?tab=approvals`,
            agentHref: brandPath('agent-mode'),
            integrationsHref: brandPath('integrations'),
          }}
        />
      )}
    </DataState>
  )
}

/** The brand in the address bar: its org slug (Agent plan) and newest run slug (articles). */
function useBrandSlugs(): { orgSlug: string; runSlug: string | null } {
  const project = useActiveProject()
  return { orgSlug: project.orgSlug ?? '', runSlug: project.slug ?? null }
}

/** The Calendar tab: the Growth Agent's month plan and the brand's own articles, day by day. */
export function CalendarView(): JSX.Element {
  const { orgSlug, runSlug } = useBrandSlugs()
  const brandPath = useBrandPath()
  const today = localToday()
  const data = useCalendarData({ orgSlug, runSlug, today })
  const showBoard = !data.notStarted || data.items.length > 0
  return (
    <div className="flex flex-col gap-5 pb-6">
      {!data.merged && !data.loading && (
        <CalendarHeader today={today} title={viewTitle('month', today)} />
      )}
      {runSlug ? <CalendarArticleActions slug={runSlug} today={today} /> : null}
      {data.notStarted && <AgentNotStarted agentHref={brandPath('agent-mode')} />}
      {showBoard && <BoardArea data={data} orgSlug={orgSlug} runSlug={runSlug} />}
      {data.error && data.plan && <ErrorLine message={data.error} />}
    </div>
  )
}
