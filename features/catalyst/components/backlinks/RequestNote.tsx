import type { RequestAllowance } from '@/lib/api/backlink-requests'

/** What a request costs, and how many are left this month. */
export function RequestNote({ allowance }: { allowance: RequestAllowance }): JSX.Element | null {
  if (allowance.limit === 0) return null
  const left = Math.max(0, allowance.limit - allowance.used)
  return (
    <p className="text-[12px] text-[var(--cat-ink-3)]">
      Requests are free. If we can get the site, you’ll see its price here and pay only when you
      order.{' '}
      <span className="font-medium text-[var(--cat-ink-2)]">
        {left} of {allowance.limit} requests left this month.
      </span>
    </p>
  )
}
