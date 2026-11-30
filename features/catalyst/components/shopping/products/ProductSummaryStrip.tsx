import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import type { ProductAudit } from '@/lib/api/product-audit'

/** One card, four cells: how many products, how many ready, the average, and missing schema. */
export function ProductSummaryStrip({ audit }: { audit: ProductAudit }): JSX.Element {
  const cells = [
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
  return (
    <section
      aria-label="Product audit totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {cells.map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}
