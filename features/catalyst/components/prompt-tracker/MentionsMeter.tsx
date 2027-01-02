import { TickBar } from '@/features/catalyst/components/brands/BrandBits'

/** Ticks in the meter; the totals row keeps the same width free. */
export const MENTION_TICKS = 12

interface MentionsMeterProps {
  /** AI answers that name the brand. */
  mentions: number
  /** AI answers checked. */
  runs: number
}

/**
 * How often AI answers named the brand: a meter of answers naming it out of answers
 * checked, with the count beside it.
 */
export function MentionsMeter({ mentions, runs }: MentionsMeterProps): JSX.Element {
  if (runs === 0) return <span className="text-[13px] text-[var(--cat-ink-3)]">-</span>
  return (
    <span
      className="flex items-center gap-2"
      title={`Named in ${String(mentions)} of ${String(runs)} AI responses`}
    >
      <TickBar value={(mentions / runs) * 100} ticks={MENTION_TICKS} showValue={false} />
      <span className="text-[12px] text-[var(--cat-ink-2)] tabular-nums">
        {mentions}/{runs}
      </span>
    </span>
  )
}
