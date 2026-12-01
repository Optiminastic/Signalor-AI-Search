import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'

import { CountdownRing } from './CountdownRing'

interface NextCheckBadgeProps {
  label: string
  progress: number
}

/** Shown in place of Re-analyze while the brand is inside its 24h window. */
export function NextCheckBadge({ label, progress }: NextCheckBadgeProps): JSX.Element {
  return (
    <span title="Analysis runs once every 24 hours" className={`${CONTROL_CHIP} cursor-default`}>
      <CountdownRing progress={progress} />
      <span className="text-[var(--cat-ink-2)]">
        Next check in <span className="font-semibold text-[var(--cat-ink)]">{label}</span>
      </span>
    </span>
  )
}
