import type { AgentHeadline } from '@/features/catalyst/calendar/task-detail-model'
import { AgentLogoPulse } from '@/features/catalyst/components/calendar/AgentLogoPulse'
import type { FlowStage } from '@/lib/api/agent-mode-task-flow'
import { Check, Eye, PenLine, Search, Send, Sparkles } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

const STAGE_ICON: Record<FlowStage['key'], LucideIcon> = {
  planned: Search,
  drafting: PenLine,
  review: Eye,
  sending: Send,
  done: Check,
}

const CARD = 'rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-canvas)] p-4'

interface AgentInActionCardProps {
  headline: AgentHeadline
  stage: { key: FlowStage['key']; step: number; total: number }
}

/** The animated Signalor mark, with a badge for what the agent is doing at this stage. */
function AgentMark({ live, stage }: { live: boolean; stage: FlowStage['key'] }): JSX.Element {
  const Icon = STAGE_ICON[stage]
  return (
    <span className="relative">
      <AgentLogoPulse live={live} size={132} />
      <span
        key={stage}
        className={`cat-pop absolute right-0 bottom-1 grid size-9 place-items-center rounded-full ring-4 ring-[var(--cat-canvas)] ${
          live ? 'bg-[#e04a3d] text-white' : 'bg-[var(--cat-card)] text-[var(--cat-ink-3)]'
        }`}
      >
        <Icon size={16} strokeWidth={2.2} aria-hidden />
      </span>
    </span>
  )
}

function LiveBadge({ live }: { live: boolean }): JSX.Element {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium ${
        live
          ? 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]'
          : 'bg-[var(--cat-hover)] text-[var(--cat-ink-3)]'
      }`}
    >
      <span className="relative flex size-1.5">
        {live && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-70" />
        )}
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      {live ? 'Live' : 'Idle'}
    </span>
  )
}

/** "Step 2 of 5" as the app's segmented tick meter; the tick being worked on pulses. */
function StepMeter({
  step,
  total,
  live,
}: {
  step: number
  total: number
  live: boolean
}): JSX.Element {
  return (
    <div className="flex items-center gap-2.5" aria-label={`Step ${step} of ${total}`}>
      <span className="flex gap-[3px]" aria-hidden>
        {Array.from({ length: total }, (_, i) => {
          const on = i < step
          const current = i === step - 1 && live
          return (
            <span
              key={i}
              className={`h-3.5 w-[3px] rounded-[1px] ${on ? 'bg-[#e04a3d]' : 'bg-[var(--cat-control-border)]'} ${current ? 'animate-pulse' : ''}`}
            />
          )
        })}
      </span>
      <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        Step {step} of {total}
      </span>
    </div>
  )
}

/** What the agent is doing on this task right now, drawn as a live radar. */
export function AgentInActionCard({ headline, stage }: AgentInActionCardProps): JSX.Element {
  return (
    <section aria-label="Agent in action" aria-live="polite" className={CARD}>
      <div className="flex items-start gap-3">
        <Sparkles size={20} aria-hidden className="mt-0.5 shrink-0 text-[#e04a3d]" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold text-[var(--cat-ink)]">Agent in action</h3>
          <p className="text-[12.5px] text-[var(--cat-ink-3)]">
            {headline.live
              ? 'This may take a few moments…'
              : 'Nothing running on this task right now'}
          </p>
        </div>
        <LiveBadge live={headline.live} />
      </div>
      <div className="flex flex-col items-center gap-1 pt-5 pb-1 text-center">
        <AgentMark live={headline.live} stage={stage.key} />
        <p className="mt-4 flex items-center gap-1 text-[15px] font-semibold text-[var(--cat-ink)]">
          <span className={headline.live ? 'cat-agent-shimmer' : ''}>{headline.title}</span>
          {headline.live && (
            <span aria-hidden className="h-4 w-[2px] animate-pulse rounded-full bg-[#e04a3d]" />
          )}
        </p>
        <p className="max-w-[260px] text-[12.5px] text-[var(--cat-ink-3)]">{headline.detail}</p>
        <div className="mt-3">
          <StepMeter step={stage.step} total={stage.total} live={headline.live} />
        </div>
      </div>
    </section>
  )
}
