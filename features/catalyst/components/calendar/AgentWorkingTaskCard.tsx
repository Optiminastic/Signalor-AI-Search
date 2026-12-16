import { currentStage, stagesFromStatus } from '@/features/catalyst/calendar/task-detail-model'
import { AgentLogoPulse } from '@/features/catalyst/components/calendar/AgentLogoPulse'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import { ChevronRight } from '@/lib/icons'

const FOCUS = 'focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

interface AgentWorkingTaskCardProps {
  task: CalendarTask
  onOpen: (task: CalendarTask) => void
}

/** "Step 2 of 5" as the app's tick meter; the tick being worked on pulses. */
function StepTicks({ step, total }: { step: number; total: number }): JSX.Element {
  return (
    <span className="flex shrink-0 gap-[2px]" role="img" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-3 w-[3px] rounded-[1px] ${i < step ? 'bg-[#e04a3d]' : 'bg-[var(--cat-hover)]'} ${i === step - 1 ? 'animate-pulse' : ''}`}
        />
      ))}
    </span>
  )
}

/** One task the agent is on right now, as a compact chip; opens the task's live detail. */
export function AgentWorkingTaskCard({ task, onOpen }: AgentWorkingTaskCardProps): JSX.Element {
  const stage = currentStage(task, null)
  const label = stagesFromStatus(task).stages[stage.step - 1]?.label ?? 'Working'
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      title={`${label}: ${task.title}`}
      className={`group relative inline-flex h-[34px] max-w-full min-w-0 items-center gap-2 overflow-hidden rounded-full border border-[#e04a3d]/25 bg-[var(--cat-card)] pr-2.5 pl-2 text-[12.5px] transition-colors hover:border-[#e04a3d]/45 hover:bg-[var(--cat-hover)] ${FOCUS}`}
    >
      <AgentLogoPulse live size={20} />
      <span className="cat-agent-shimmer shrink-0 font-medium">{label}</span>
      <span aria-hidden className="text-[var(--cat-ink-3)]">
        ·
      </span>
      <span className="max-w-[220px] min-w-0 truncate font-medium text-[var(--cat-ink)]">
        {task.title}
      </span>
      <StepTicks step={stage.step} total={stage.total} />
      <ChevronRight
        size={14}
        aria-hidden
        className="shrink-0 text-[var(--cat-ink-3)] transition-transform group-hover:translate-x-0.5"
      />
      <span aria-hidden className="cat-chip-sheen pointer-events-none absolute inset-0" />
    </button>
  )
}
