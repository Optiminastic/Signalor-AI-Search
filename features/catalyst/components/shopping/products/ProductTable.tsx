import { PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import type { ShoppingListing } from '@/lib/api/google-shopping'
import type { ProductPage } from '@/lib/api/product-audit'

import { GoogleCells } from './google/GoogleCells'

const COLUMNS: { label: string; className: string }[] = [
  { label: 'Product', className: '' },
  { label: 'Score', className: 'w-[80px] text-right' },
  { label: 'Price', className: 'w-[104px] text-right' },
  { label: 'Availability', className: 'w-[120px]' },
  { label: 'Issues', className: 'w-[30%]' },
  { label: 'Status', className: 'w-[112px]' },
]

// With Google Shopping data every column but Product gets a fixed width, so the
// product name keeps ~250px and the table fits a laptop-width content area.
const COLUMNS_WITH_GOOGLE: { label: string; className: string }[] = [
  { label: 'Product', className: '' },
  { label: 'Score', className: 'w-[64px] text-right' },
  { label: 'Price', className: 'w-[100px] text-right' },
  { label: 'Availability', className: 'w-[104px]' },
  { label: 'Issues', className: 'w-[180px]' },
  { label: 'Status', className: 'w-[104px]' },
  { label: 'Google Shopping', className: 'w-[140px]' },
  { label: 'Cheapest other', className: 'w-[150px]' },
]

type Listings = Record<string, ShoppingListing> | undefined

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

interface RowProps {
  page: ProductPage
  listings: Listings
  onOpen: (url: string) => void
}

function Row({ page, listings, onOpen }: RowProps): JSX.Element {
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
      {listings ? <GoogleCells listing={listings[page.url]} /> : null}
    </tr>
  )
}

/** Every audited product, worst first; a row opens its checklist. */
export function ProductTable({
  pages,
  listings,
  onOpen,
}: {
  pages: ProductPage[]
  listings?: Record<string, ShoppingListing>
  onOpen: (url: string) => void
}): JSX.Element {
  const columns = listings ? COLUMNS_WITH_GOOGLE : COLUMNS
  return (
    <div className="overflow-x-auto">
      <table className={`w-full table-fixed ${listings ? 'min-w-[1100px]' : 'min-w-[860px]'}`}>
        <thead>
          <tr>
            {columns.map(c => (
              <th key={c.label} className={`${PLAN_TH} ${c.className}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pages.map(p => (
            <Row key={p.url} page={p} listings={listings} onOpen={onOpen} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
