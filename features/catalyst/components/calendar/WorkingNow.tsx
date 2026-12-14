import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface WorkingNowProps {
  tasks: CalendarTask[]
  onOpen: (taskId: number) => void
}

/** "The agent is working on 2 tasks now", with each one a click away from its flow. */
export function WorkingNow({ tasks, onOpen }: WorkingNowProps): JSX.Element | null {
  if (tasks.length === 0) return null
  const count = tasks.length
  return (
    <section
      aria-label="Working now"
      className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e04a3d]/25 bg-[#e04a3d]/[0.05] px-3 py-2.5"
    >
      <span className="flex items-center gap-2 text-[13px] font-medium text-[var(--cat-ink)]">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#e04a3d] opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-[#e04a3d]" />
        </span>
        The agent is working on {count} task{count === 1 ? '' : 's'} now
      </span>
      {tasks.map(task => (
        <button
          key={task.id}
          type="button"
          onClick={() => onOpen(task.id)}
          className="max-w-[260px] truncate rounded-full border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 py-1 text-[12.5px] text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
        >
          {task.title}
        </button>
      ))}
    </section>
  )
}
