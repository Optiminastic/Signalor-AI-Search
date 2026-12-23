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
  'inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 text-[11.5px] font-medium whitespace-nowrap text-[var(--cat-ink)]'
/** How strongly a tone's colour tints its badge. */
const TINT = '12%'

function tinted(color: string): { backgroundColor: string; borderColor: string } {
  return {
    backgroundColor: `color-mix(in srgb, ${color} ${TINT}, transparent)`,
    borderColor: `color-mix(in srgb, ${color} 30%, transparent)`,
  }
}

const TONE: Record<Exclude<StateTone, 'unknown'>, { icon: LucideIcon; color: string }> = {
  waiting: { icon: Clock, color: YELLOW },
  progress: { icon: Loader, color: YELLOW },
  success: { icon: CircleCheck, color: GREEN },
  danger: { icon: CircleX, color: NEG },
  closed: { icon: CircleMinus, color: 'var(--cat-ink-3)' },
}

/**
 * Where an action stands, tinted by tone: amber while it waits, green once it
 * went out, red when it failed, grey when it was closed. "Outcome unknown" wears
 * a warning icon, so it can't be mistaken for pending or failed.
 */
export function ActionStateBadge({ state, kind }: ActionStateBadgeProps): JSX.Element {
  const meta = stateMeta(state, kind)
  if (meta.tone === 'unknown') {
    return (
      <span className={CHIP} style={tinted(YELLOW)} data-state={state}>
        <TriangleAlert size={12} style={{ color: YELLOW }} aria-hidden="true" />
        {meta.label}
      </span>
    )
  }
  const { icon: Icon, color } = TONE[meta.tone]
  return (
    <span className={CHIP} style={tinted(color)} data-state={state}>
      <Icon size={12} strokeWidth={2.2} style={{ color }} aria-hidden="true" />
      {meta.label}
    </span>
  )
}
