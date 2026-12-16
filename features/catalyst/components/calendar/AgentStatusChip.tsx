import { AgentLogoPulse } from '@/features/catalyst/components/calendar/AgentLogoPulse'

interface AgentStatusChipProps {
  count: number
}

/** "Agent is working on 2 tasks", led by the live Signalor mark; quiet when nothing runs. */
export function AgentStatusChip({ count }: AgentStatusChipProps): JSX.Element {
  const live = count > 0
  return (
    <span
      aria-live="polite"
      className="inline-flex h-[34px] w-fit shrink-0 items-center gap-2 rounded-full border border-[var(--cat-card-border)] bg-[var(--cat-card)] pr-3.5 pl-2 text-[13px]"
    >
      <AgentLogoPulse live={live} size={22} />
      {live ? (
        <span className="font-medium text-[var(--cat-ink)]">
          Agent is working on {count} task{count === 1 ? '' : 's'}
        </span>
      ) : (
        <span className="text-[var(--cat-ink-3)]">Agent is idle. Nothing running right now</span>
      )}
    </span>
  )
}
