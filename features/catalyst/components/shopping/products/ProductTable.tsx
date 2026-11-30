import { PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import type { ProductPage } from '@/lib/api/product-audit'

const COLUMNS: { label: string; className: string }[] = [
  { label: 'Product', className: '' },
  { label: 'Score', className: 'w-[80px] text-right' },
  { label: 'Price', className: 'w-[104px] text-right' },
  { label: 'Availability', className: 'w-[120px]' },
  { label: 'Issues', className: 'w-[30%]' },
  { label: 'Status', className: 'w-[112px]' },
]

function path(url: string): string {
  try {
    return new URL(url).pathname
  } catch {
    return url
  }
}

function scoreTone(score: number): string {
  if (score >= 80) return 'text-[#15803d] dark:text-[#4ade80]'
  if (score >= 50) return 'text-[#b45309] dark:text-[#fbbf24]'
  return 'text-[#b91c1c] dark:text-[#f87171]'
}

function Status({ ready }: { ready: boolean }): JSX.Element {
  const look = ready
    ? 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]'
    : 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]'
  return (
    <span className={`inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-medium ${look}`}>
      {ready ? 'Ready' : 'Needs work'}
    </span>
  )
}

function Row({ page, onOpen }: { page: ProductPage; onOpen: (url: string) => void }): JSX.Element {
  const [first, ...rest] = page.issues
  return (
    <tr
      className="cursor-pointer border-t border-[var(--cat-card-border)] hover:bg-[var(--cat-hover)]/40"
      onClick={() => onOpen(page.url)}
    >
      <td className={`${PLAN_TD} max-w-0`}>
        <span className="block truncate font-medium">{page.name || path(page.url)}</span>
        <span className="block truncate font-mono text-[11.5px] text-[var(--cat-ink-3)]">
          {path(page.url)}
        </span>
      </td>
      <td className={`${PLAN_TD} text-right font-semibold tabular-nums ${scoreTone(page.score)}`}>
        {page.score}
      </td>
      <td className={`${PLAN_TD} text-right tabular-nums`}>
        {page.price ? `${page.price} ${page.currency}`.trim() : '-'}
      </td>
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)]`}>{page.availability || '-'}</td>
      <td className={`${PLAN_TD} max-w-0 truncate text-[var(--cat-ink-2)]`}>
        {first ? `${first.label}${rest.length ? ` +${rest.length} more` : ''}` : 'None'}
      </td>
      <td className={PLAN_TD}>
        <Status ready={page.ready} />
      </td>
    </tr>
  )
}

/** Every audited product, worst first; a row opens its checklist. */
export function ProductTable({
  pages,
  onOpen,
}: {
  pages: ProductPage[]
  onOpen: (url: string) => void
}): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] table-fixed">
        <thead>
          <tr>
            {COLUMNS.map(c => (
              <th key={c.label} className={`${PLAN_TH} ${c.className}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pages.map(p => (
            <Row key={p.url} page={p} onOpen={onOpen} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
