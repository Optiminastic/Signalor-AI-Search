import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { PLAN_CARD, PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import {
  conversion,
  count,
  money,
  SOURCE_LABEL,
} from '@/features/catalyst/components/shopping/insights/sales-format'
import type { Sales } from '@/lib/api/signals'

type SourceRow = Sales['by_source'][number]

const MARK = 18
const NEUTRAL = '#a1a1aa'
const COLUMNS: { label: string; className: string }[] = [
  { label: 'Source', className: 'w-[34%]' },
  { label: 'Type', className: '' },
  { label: 'Visits', className: 'w-[96px] text-right' },
  { label: 'Orders', className: 'w-[96px] text-right' },
  { label: 'Conversion', className: 'w-[104px] text-right' },
  { label: 'Revenue', className: 'w-[104px] text-right' },
]

/** An engine logo for AI answers, the site's favicon for a domain, nothing for direct. */
function sourceMark(row: SourceRow): JSX.Element | null {
  if (row.source === 'ai') return <EngineLogo name={row.detail} size={MARK} />
  if (!row.detail) return null
  return <BrandFavicon domain={row.detail} name={row.detail} color={NEUTRAL} size={MARK} />
}

function Row({ row, currency }: { row: SourceRow; currency: string }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)]">
      <td className={`${PLAN_TD} max-w-0`}>
        <span className="flex min-w-0 items-center gap-2">
          {sourceMark(row)}
          <span className="truncate font-medium">
            {row.detail || SOURCE_LABEL[row.source] || row.source}
          </span>
        </span>
      </td>
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)]`}>
        {SOURCE_LABEL[row.source] ?? row.source}
      </td>
      <td className={`${PLAN_TD} text-right tabular-nums`}>{count(row.visits)}</td>
      <td className={`${PLAN_TD} text-right tabular-nums`}>{count(row.orders)}</td>
      <td className={`${PLAN_TD} text-right text-[var(--cat-ink-2)] tabular-nums`}>
        {conversion(row.orders, row.visits)}
      </td>
      <td className={`${PLAN_TD} text-right font-semibold tabular-nums`}>
        {money(row.revenue, currency)}
      </td>
    </tr>
  )
}

/** Where the sales came from: each AI engine, backlink site, search, other sites and direct. */
export function SalesSourcesTable({ sales }: { sales: Sales }): JSX.Element {
  return (
    <section aria-label="Sales by source" className={PLAN_CARD}>
      <div className="border-b border-[var(--cat-card-border)] px-4 py-3">
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Sales by source</h3>
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Which AI answers, backlinks and sites sent the visitors who bought
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] table-fixed">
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
            {sales.by_source.map(r => (
              <Row key={`${r.source}-${r.detail}`} row={r} currency={sales.currency} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
