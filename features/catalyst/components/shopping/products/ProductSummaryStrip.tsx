import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import {
  googleSummaryCell,
  type SummaryCell,
} from '@/features/catalyst/signals/google-shopping-view-model'
import type { ShoppingCheck } from '@/lib/api/google-shopping'
import type { ProductAudit } from '@/lib/api/product-audit'

interface ProductSummaryStripProps {
  audit: ProductAudit
  google?: ShoppingCheck | null
}

function auditCells(audit: ProductAudit): SummaryCell[] {
  return [
    {
      label: 'Products audited',
      help: 'Product pages found on your site and checked, up to 50 per audit.',
      value: String(audit.product_count),
      footer: audit.pages_failed
        ? `${audit.pages_failed} page(s) didn’t load`
        : 'from your sitemap',
    },
    {
      label: 'Ready for AI shopping',
      help: 'Score of 80 or more, with Product structured data, a price and availability.',
      value: String(audit.ready_count),
      footer: `of ${audit.product_count} products`,
    },
    {
      label: 'Average score',
      help: 'Out of 100. Each issue takes off a fixed number of points.',
      value: audit.avg_score === null ? '-' : String(audit.avg_score),
      footer: 'out of 100',
    },
    {
      label: 'Missing Product schema',
      help: 'Pages with no Product structured data: AI assistants can’t read their price or stock.',
      value: String(audit.missing_schema),
      footer: 'the biggest fix',
    },
  ]
}

/** Products audited, ready, the average, missing schema, and (once checked) Google Shopping coverage. */
export function ProductSummaryStrip({ audit, google }: ProductSummaryStripProps): JSX.Element {
  const cells = google ? [...auditCells(audit), googleSummaryCell(google)] : auditCells(audit)
  return (
    <section
      aria-label="Product audit totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x ${google ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}
    >
      {cells.map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}
