'use client'

import { planRangeLabel } from '@/features/catalyst/calendar/calendar-model'
import { CalendarBoard } from '@/features/catalyst/components/calendar/CalendarBoard'
import { DataState } from '@/features/catalyst/components/DataState'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCalendarRoutines, usePlanCalendar } from '@/hooks/usePlanCalendar'

const EMPTY_TITLE = 'No month plan right now'
const EMPTY_HINT =
  'The Growth Agent builds a new month plan automatically once your site analysis is done, and again when each month ends.'

function Title({ range }: { range: string | null }): JSX.Element {
  return (
    <div>
      <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">Calendar</h1>
      <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
        What the Growth Agent will publish and send this month
        {range ? ` · ${range}` : ''}
      </p>
    </div>
  )
}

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
  const { plan, isLoading, error, setStatus, busyTaskId } = usePlanCalendar(orgSlug)
  // Without a plan the error is the page's message (e.g. the plan isn't on this tier).
  const emptyTitle = error ?? EMPTY_TITLE
  const routines = useCalendarRoutines(orgSlug)
  const approvalsHref = `${brandPath('agent-mode')}?tab=approvals`
  return (
    <div className="flex flex-col gap-4 pb-6">
      <Title range={plan ? planRangeLabel(plan.startsOn, plan.endsOn) : null} />
      {error && plan && <ErrorLine message={error} />}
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
            actions={{ agentHref: approvalsHref, busyTaskId, onSetStatus: setStatus }}
            routines={routines}
            links={{
              approvalsHref,
              agentHref: brandPath('agent-mode'),
              integrationsHref: brandPath('integrations'),
            }}
          />
        )}
      </DataState>
    </div>
  )
}
