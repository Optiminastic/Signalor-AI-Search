const BADGE_BASE = 'rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase'

interface PlanBadgeProps {
  popular?: boolean
}

/** The small pill next to a plan name. */
export function PlanBadge({ popular }: PlanBadgeProps): JSX.Element | null {
  if (popular) {
    return (
      <span className={`bg-primary-strong text-primary-foreground ${BADGE_BASE}`}>Popular</span>
    )
  }
  return null
}
