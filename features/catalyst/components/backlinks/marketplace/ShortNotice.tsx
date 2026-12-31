import { YELLOW } from '@/features/catalyst/constants'

import { formatCredits } from './marketplace-format'

/** Not enough credits, and how many more are needed. */
export function ShortNotice({ price, balance }: { price: number; balance: number }): JSX.Element {
  return (
    <div
      role="status"
      className="rounded-xl border px-4 py-3 text-[12.5px] text-[var(--cat-ink)]"
      style={{ borderColor: YELLOW, background: `color-mix(in srgb, ${YELLOW} 10%, transparent)` }}
    >
      <span className="font-semibold">Not enough credits.</span> This site needs{' '}
      {formatCredits(price - balance)} more than you have. Credits come with your plan, or ask your
      account manager to add some.
    </div>
  )
}
