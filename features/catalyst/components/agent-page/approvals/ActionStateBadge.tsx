import {
  CircleCheck,
  CircleMinus,
  CircleX,
  Clock,
  Loader,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'

import { stateMeta, type StateTone } from '@/features/catalyst/agent-approvals'
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import type { ActionState } from '@/lib/api/agent-mode-approvals'

interface ActionStateBadgeProps {
  state: ActionState
  kind: string
}

const CHIP =
  'inline-flex h-[24px] shrink-0 items-center gap-1.5 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap text-[var(--cat-ink)]'

const TONE: Record<Exclude<StateTone, 'unknown'>, { icon: LucideIcon; color: string }> = {
  waiting: { icon: Clock, color: 'var(--cat-ink-3)' },
  progress: { icon: Loader, color: YELLOW },
  success: { icon: CircleCheck, color: GREEN },
  danger: { icon: CircleX, color: NEG },
  closed: { icon: CircleMinus, color: 'var(--cat-ink-3)' },
}

/**
 * Where an action stands. "Outcome unknown" wears a warning icon and an amber
 * edge instead of a dot, so it can't be mistaken for pending or failed.
 */
export function ActionStateBadge({ state, kind }: ActionStateBadgeProps): JSX.Element {
  const meta = stateMeta(state, kind)
  if (meta.tone === 'unknown') {
    return (
      <span className={CHIP} style={{ borderColor: YELLOW }} data-state={state}>
        <TriangleAlert size={12} style={{ color: YELLOW }} aria-hidden="true" />
        {meta.label}
      </span>
    )
  }
  const { icon: Icon, color } = TONE[meta.tone]
  return (
    <span className={`${CHIP} border-[var(--cat-border)]`} data-state={state}>
      <Icon size={12} strokeWidth={2.2} style={{ color }} aria-hidden="true" />
      {meta.label}
    </span>
  )
}
