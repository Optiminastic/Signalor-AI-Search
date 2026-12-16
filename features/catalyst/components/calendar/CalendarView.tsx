'use client'

import { localToday } from '@/features/catalyst/calendar/calendar-model'
import { viewTitle } from '@/features/catalyst/calendar/calendar-view-model'
import { AgentNotStarted } from '@/features/catalyst/components/calendar/AgentNotStarted'
import { CalendarBoard } from '@/features/catalyst/components/calendar/CalendarBoard'
import { CalendarHeader } from '@/features/catalyst/components/calendar/CalendarHeader'
import { DataState } from '@/features/catalyst/components/DataState'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCalendarRoutines, usePlanCalendar } from '@/hooks/usePlanCalendar'

const EMPTY_TITLE = 'No month plan right now'
const EMPTY_HINT =
  'The Growth Agent builds a new month plan automatically once your site analysis is done, and again when each month ends.'

function ErrorLine({ message }: { message: string }): JSX.Element {
  return (
    <p role="alert" className="text-[12.5px] text-[#b42318] dark:text-[#f87171]">
      {message}
    </p>
  )
}

/** The Calendar tab: the Growth Agent's month plan, day by day. */
export function CalendarView(): JSX.Element {
  const orgSlug = useActiveProject().orgSlug ?? ''
  const brandPath = useBrandPath()
  const { plan, isLoading, error, notStarted, setStatus, busyTaskId } = usePlanCalendar(orgSlug)
  // Without a plan the error is the page's message (e.g. the plan isn't on this tier).
  const emptyTitle = error ?? EMPTY_TITLE
  const routines = useCalendarRoutines(orgSlug)
  const today = localToday()
  return (
    <div className="flex flex-col gap-5 pb-6">
      {!plan && !isLoading && <CalendarHeader today={today} title={viewTitle('month', today)} />}
      {notStarted ? (
        <AgentNotStarted agentHref={brandPath('agent-mode')} />
      ) : (
        <DataState
          isLoading={isLoading}
          isEmpty={!plan}
          emptyTitle={emptyTitle}
          emptyHint={error ? '' : EMPTY_HINT}
        >
          {plan && (
            <CalendarBoard
              orgSlug={orgSlug}
              plan={plan}
              actions={{ busyTaskId, onSetStatus: setStatus }}
              routines={routines}
              links={{
                approvalsHref: `${brandPath('agent-mode')}?tab=approvals`,
                agentHref: brandPath('agent-mode'),
                integrationsHref: brandPath('integrations'),
              }}
            />
          )}
        </DataState>
      )}
      {error && plan && <ErrorLine message={error} />}
    </div>
  )
}
