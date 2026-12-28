import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import type { ProductAudit } from '@/lib/api/product-audit'

const CARD = `${PLAN_CARD} flex flex-col gap-3 p-4`

/** The most common issues across the catalog, as a share of products. */
export function TopIssuesCard({ audit }: { audit: ProductAudit }): JSX.Element {
  const total = Math.max(1, audit.product_count)
  return (
    <section aria-label="Top issues across products" className={CARD}>
      <div>
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">
          Top issues across your products
        </h3>
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Fix these first: they affect the most product pages
        </p>
      </div>
      {audit.top_issues.length === 0 ? (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">
          No issues found. Every product page passed.
        </p>
      ) : (
        <Draw name="issues">
          <ul className="flex flex-col gap-2.5">
            {audit.top_issues.map(i => (
              <li
                key={i.code}
                className="grid grid-cols-[minmax(0,240px)_auto_72px] items-center justify-start gap-4"
                title={i.fix}
              >
                <span className="truncate text-[12.5px] text-[var(--cat-ink)]">{i.label}</span>
                <TickBar value={(i.count / total) * 100} ticks={18} showValue={false} />
                <span className="w-[72px] text-right text-[12px] text-[var(--cat-ink-2)] tabular-nums">
                  {i.count} of {audit.product_count}
                </span>
              </li>
            ))}
          </ul>
        </Draw>
      )}
    </section>
  )
}
