'use client'

import { useRouter } from 'next/navigation'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Sparkles } from '@/lib/icons'

interface AgentNotStartedProps {
  /** The brand's Agent page. */
  agentHref: string
}

/**
 * Shown instead of the calendar when the brand's Growth Agent hasn't started yet
 * (no program, so there is no month plan to show). Points the user to the Agent.
 */
export function AgentNotStarted({ agentHref }: AgentNotStartedProps): JSX.Element {
  const router = useRouter()
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-[#e04a3d]/10 text-[#e04a3d]">
        <Sparkles size={20} />
      </span>
      <h2 className="text-[17px] font-semibold text-[var(--cat-ink)]">
        Start the Growth Agent to fill your calendar
      </h2>
      <p className="max-w-[460px] text-[13.5px] leading-relaxed text-[var(--cat-ink-3)]">
        The Agent hasn&apos;t started for this brand yet. Open it and start a chat: it reads your
        latest analysis, builds your month plan, and every task shows up here on its day.
      </p>
      <PrimaryButton icon={Sparkles} onClick={() => router.push(agentHref)}>
        Start chatting with the Agent
      </PrimaryButton>
    </div>
  )
}
