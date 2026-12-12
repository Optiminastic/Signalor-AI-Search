import { formatCredits } from './marketplace-format'

interface CreditBalanceProps {
  balance: number | null | undefined
}

/** "Balance 12,500 credits", shown beside marketplace views. */
export function CreditBalance({ balance }: CreditBalanceProps): JSX.Element | null {
  if (balance === null || balance === undefined) return null
  return (
    <span className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] text-[var(--cat-ink-2)]">
      Balance
      <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
        {formatCredits(balance)}
      </span>
    </span>
  )
}
