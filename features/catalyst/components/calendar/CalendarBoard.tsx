'use client'

import { useState } from 'react'

import { articleTaskId } from '@/features/catalyst/calendar/article-events'
import { eventFilters, viewTitle } from '@/features/catalyst/calendar/calendar-view-model'
import {
  useCalendarBoard,
  type CalendarBoardState,
} from '@/features/catalyst/calendar/useCalendarBoard'
import { AgentStatusChip } from '@/features/catalyst/components/calendar/AgentStatusChip'
import { AgentWorkingTasks } from '@/features/catalyst/components/calendar/AgentWorkingTasks'
import { ArticleEntryDialog } from '@/features/catalyst/components/calendar/ArticleEntryDialog'
import { CalendarDayPanel } from '@/features/catalyst/components/calendar/CalendarDayPanel'
import { FilterPills } from '@/features/catalyst/components/calendar/CalendarFilterPills'
import { CalendarGrid } from '@/features/catalyst/components/calendar/CalendarGrid'
import { CalendarHeader } from '@/features/catalyst/components/calendar/CalendarHeader'
import { CalendarList } from '@/features/catalyst/components/calendar/CalendarList'
import type { FlowLinks } from '@/features/catalyst/components/calendar/FlowNextStep'
import { TaskDetailDialog } from '@/features/catalyst/components/calendar/task-detail/TaskDetailDialog'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { CalendarTask, PlanCalendar } from '@/lib/api/agent-mode-calendar'
import type { ArticleCalendarItem } from '@/lib/api/content-calendar'

interface CalendarBoardProps {
  orgSlug: string
  plan: PlanCalendar
  actions: {
    busyTaskId: number | null
    onSetStatus: (taskId: number, status: PlanTaskChoice) => void
  }
  links: FlowLinks
  /** The agent's recurring routines that are on, shown on their weekday. */
  routines: { title: string; weekday: number }[]
  /** The brand's own Content articles on the calendar (their entries have negative ids). */
  articles?: { slug: string; items: ArticleCalendarItem[] }
}

interface BodyProps {
  board: CalendarBoardState
  title: string
  onOpen: (taskId: number) => void
}

/** The grid (or agenda) with the selected day beside it on wide screens and below it on narrow ones. */
function BoardBody({ board, title, onOpen }: BodyProps): JSX.Element {
  if (board.mode === 'list')
    return <CalendarList weeks={board.weeks} title={title} onOpen={onOpen} />
  const showPanel = board.panelOpen && board.selected !== null
  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)] items-start gap-4 ${showPanel ? 'xl:grid-cols-[minmax(0,1fr)_320px]' : ''}`}
    >
      <CalendarGrid
        weeks={board.weeks}
        selectedDay={board.panelOpen ? (board.selected?.iso ?? null) : null}
        onSelectDay={board.selectDay}
        onOpenTask={onOpen}
        compact={board.mode === 'month'}
      />
      {showPanel && board.selected && (
        <CalendarDayPanel day={board.selected} onOpen={onOpen} onClose={board.closePanel} />
      )}
    </div>
  )
}

interface FiltersAndAgentProps {
  board: ReturnType<typeof useCalendarBoard>
  options: ReturnType<typeof eventFilters>
  working: CalendarTask[]
  onOpenTask: (id: number) => void
}

/** Event filters with the agent's status beside them, then one card per task it is working on. */
function FiltersAndAgent({
  board,
  options,
  working,
  onOpenTask,
}: FiltersAndAgentProps): JSX.Element {
  return (
    <>
      <AgentWorkingTasks
        working={working}
        onOpen={task => {
          board.showTask(task)
          onOpenTask(task.id)
        }}
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills options={options} value={board.filter} onChange={board.setFilter} />
        <AgentStatusChip count={working.length} />
      </div>
    </>
  )
}

function findArticle(
  articles: CalendarBoardProps['articles'],
  id: number | null,
): { slug: string; item: ArticleCalendarItem } | null {
  if (!articles || id === null || id >= 0) return null
  const item = articles.items.find(i => articleTaskId(i) === id)
  return item ? { slug: articles.slug, item } : null
}

interface OpenDialogsProps {
  orgSlug: string
  links: FlowLinks
  actions: CalendarBoardProps['actions']
  task: CalendarTask | null
  article: { slug: string; item: ArticleCalendarItem } | null
  onClose: () => void
}

/** The pop-up for whatever is open: one of the agent's tasks, or one of the brand's articles. */
function OpenDialogs({
  orgSlug,
  links,
  actions,
  task,
  article,
  onClose,
}: OpenDialogsProps): JSX.Element | null {
  if (article)
    return <ArticleEntryDialog slug={article.slug} item={article.item} onClose={onClose} />
  if (!task) return null
  return (
    <TaskDetailDialog
      {...{ orgSlug, links }}
      task={task}
      busy={actions.busyTaskId === task.id}
      onSetStatus={actions.onSetStatus}
      onClose={onClose}
    />
  )
}

/** The Calendar: header, filters and agent status, then the month, week or list with the day's activities. */
export function CalendarBoard(props: CalendarBoardProps): JSX.Element {
  const { orgSlug, plan, actions, links } = props
  const board = useCalendarBoard(props)
  const [openTaskId, setOpenTaskId] = useState<number | null>(null)
  const title = viewTitle(board.mode, board.cursor)
  const openTask = plan.tasks.find(t => t.id === openTaskId && t.id > 0) ?? null
  return (
    <>
      <CalendarHeader
        today={board.today}
        title={title}
        controls={{
          ...board,
          onMode: board.setMode,
          onStep: board.step,
          onToday: board.goToday,
        }}
      />
      <FiltersAndAgent
        board={board}
        options={eventFilters(plan.tasks)}
        working={plan.tasks.filter(t => t.working && t.id > 0)}
        onOpenTask={setOpenTaskId}
      />
      <BoardBody board={board} title={title} onOpen={setOpenTaskId} />
      <OpenDialogs
        {...{ orgSlug, links, actions }}
        task={openTask}
        article={findArticle(props.articles, openTaskId)}
        onClose={() => setOpenTaskId(null)}
      />
    </>
  )
}
