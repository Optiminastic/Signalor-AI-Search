'use client'

import { useMemo, useState } from 'react'

import {
  ALL_CHANNELS,
  calendarWeeks,
  filterByType,
  localToday,
  typeOptions,
  type CalendarWeek,
} from '@/features/catalyst/calendar/calendar-model'
import { CalendarDayPanel } from '@/features/catalyst/components/calendar/CalendarDayPanel'
import { CalendarGrid } from '@/features/catalyst/components/calendar/CalendarGrid'
import type { FlowLinks } from '@/features/catalyst/components/calendar/FlowNextStep'
import { TaskFlowSheet } from '@/features/catalyst/components/calendar/TaskFlowSheet'
import { WorkingNow } from '@/features/catalyst/components/calendar/WorkingNow'
import { Card } from '@/features/catalyst/components/Card'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { PlanCalendar } from '@/lib/api/agent-mode-calendar'

interface CalendarBoardProps {
  orgSlug: string
  plan: PlanCalendar
  actions: {
    agentHref: string
    busyTaskId: number | null
    onSetStatus: (taskId: number, status: PlanTaskChoice) => void
  }
  links: FlowLinks
  /** The agent's recurring routines that are on, shown on their weekday. */
  routines: { title: string; weekday: number }[]
}

/** The day to open first: today when it is in the plan, else the plan's first day with work. */
function firstDay(weeks: CalendarWeek[]): string | null {
  const days = weeks.flat().filter(d => d.inPlan)
  return (days.find(d => d.isToday) ?? days.find(d => d.tasks.length > 0) ?? days[0])?.iso ?? null
}

/** The plan as weeks, for the chosen task type, with the agent's routines on their weekday. */
function useWeeks({ plan, routines }: CalendarBoardProps, type: string): CalendarWeek[] {
  return useMemo(
    () =>
      calendarWeeks({
        ...plan,
        tasks: filterByType(plan.tasks, type),
        today: localToday(),
        routines,
      }),
    [plan, type, routines],
  )
}

/** The type filter, the month grid and the selected day's details. */
export function CalendarBoard(props: CalendarBoardProps): JSX.Element {
  const { orgSlug, plan, actions, links } = props
  const [channel, setChannel] = useState(ALL_CHANNELS)
  const [picked, setPicked] = useState<string | null>(null)
  const weeks = useWeeks(props, channel)
  const [openTaskId, setOpenTaskId] = useState<number | null>(null)
  const working = plan.tasks.filter(t => t.working)
  const dayActions = { ...actions, onOpen: setOpenTaskId }
  const selected = picked ?? firstDay(weeks)
  const selectedTasks = weeks.flat().find(d => d.iso === selected)?.tasks ?? []
  return (
    <>
      <WorkingNow tasks={working} onOpen={setOpenTaskId} />
      <Segmented
        label="Filter by type"
        options={typeOptions(plan.tasks)}
        value={channel}
        onChange={setChannel}
      />
      <Card className="gap-4">
        <CalendarGrid weeks={weeks} selectedDay={selected} onSelectDay={setPicked} />
        {selected && <CalendarDayPanel iso={selected} tasks={selectedTasks} actions={dayActions} />}
      </Card>
      {openTaskId !== null && (
        <TaskFlowSheet
          {...{ orgSlug, links }}
          taskId={openTaskId}
          busy={actions.busyTaskId === openTaskId}
          onSetStatus={actions.onSetStatus}
          onClose={() => setOpenTaskId(null)}
        />
      )}
    </>
  )
}
