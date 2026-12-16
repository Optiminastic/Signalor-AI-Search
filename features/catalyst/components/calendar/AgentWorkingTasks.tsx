import { AgentWorkingTaskCard } from '@/features/catalyst/components/calendar/AgentWorkingTaskCard'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface AgentWorkingTasksProps {
  working: CalendarTask[]
  onOpen: (task: CalendarTask) => void
}

/** Every task the agent is on right now, each as its own live chip. Nothing renders when idle. */
export function AgentWorkingTasks({ working, onOpen }: AgentWorkingTasksProps): JSX.Element | null {
  if (!working.length) return null
  return (
    <section
      aria-label="Tasks the agent is working on"
      className="flex flex-wrap items-center gap-2"
    >
      <h2 className="mr-1 text-[11.5px] font-medium tracking-wide text-[var(--cat-ink-3)] uppercase">
        Working now
      </h2>
      {working.map(task => (
        <AgentWorkingTaskCard key={task.id} task={task} onOpen={onOpen} />
      ))}
    </section>
  )
}
