import { ArrowDownRight, ArrowUpRight, Minus, Sparkles, Unlink2 } from '@/lib/icons'

export type ChangeBadgeStatus = 'new' | 'increased' | 'decreased' | 'stable' | 'lost'

interface ChangeStatusBadgeProps {
  status: ChangeBadgeStatus
}

/** Status badges: icon + word + tint, never colour alone. */
const STATUS: Record<ChangeBadgeStatus, { label: string; icon: typeof Minus; className: string }> =
  {
    new: {
      label: 'New',
      icon: Sparkles,
      className: 'bg-[#e8f0fe] text-[#2756b8] dark:bg-[#1e2a44] dark:text-[#8fb3ff]',
    },
    increased: {
      label: 'Increased',
      icon: ArrowUpRight,
      className: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
    },
    decreased: {
      label: 'Decreased',
      icon: ArrowDownRight,
      className: 'bg-[#fdecea] text-[#c13b2f] dark:bg-[#2e1816] dark:text-[#f87171]',
    },
    stable: {
      label: 'Stable',
      icon: Minus,
      className: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
    },
    lost: {
      label: 'Lost',
      icon: Unlink2,
      className: 'border border-[#f3c5bf] text-[#c13b2f] dark:border-[#5a2a25] dark:text-[#f87171]',
    },
  }

/** How a cited source moved against the period or analysis before. */
export function ChangeStatusBadge({ status }: ChangeStatusBadgeProps): JSX.Element {
  const { label, icon: Icon, className } = STATUS[status]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${className}`}
    >
      <Icon size={12} strokeWidth={2.4} />
      {label}
    </span>
  )
}
