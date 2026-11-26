import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'
import { Globe, Quote, Star, TrendingUp } from '@/lib/icons'

/** Rows shown; the rest are listed under the table. */
export const CATEGORY_ROWS = 8
const LOGOS = 3
const LOGO = 18
const TH = 'px-3 py-2.5 text-[11px] font-medium text-[var(--cat-ink-3)]'
const TD = 'px-3 py-2.5'

function HeadCell({
  icon: Icon,
  label,
  className = '',
}: {
  icon: typeof Globe
  label: string
  className?: string
}): JSX.Element {
  return (
    <th className={`${TH} ${className}`}>
      <span className="inline-flex flex-col items-center gap-1">
        <Icon size={13} strokeWidth={2} />
        {label}
      </span>
    </th>
  )
}

/** A slim pill under the category name in its colour, its share written beside it. */
function ShareBar({ share, color }: { share: number; color: string }): JSX.Element {
  return (
    <span className="mt-1.5 flex items-center gap-2">
      <span className="flex h-[10px] w-full max-w-[200px] overflow-hidden rounded-full bg-[var(--cat-hover)]">
        <span
          className="h-full rounded-full"
          style={{ width: `${Math.max(share, 3)}%`, background: color }}
        />
      </span>
      <span className="shrink-0 text-[11px] font-semibold text-[var(--cat-ink-2)] tabular-nums">
        {share}%
      </span>
    </span>
  )
}

function CategoryCell({ row }: { row: CategoryRow }): JSX.Element {
  const { label, icon: Icon, color } = DOMAIN_CATEGORIES[row.category]
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        className="grid size-9 shrink-0 place-items-center rounded-full"
        style={{ backgroundColor: `${color}22`, color }}
      >
        <Icon size={16} strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-[var(--cat-ink)]">
          {label}
        </span>
        <ShareBar share={row.share} color={color} />
      </span>
    </span>
  )
}

function TopSites({ row }: { row: CategoryRow }): JSX.Element {
  const lead = row.domains[0]
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="flex shrink-0 -space-x-1.5">
        {row.domains.slice(0, LOGOS).map(d => (
          <span
            key={d.domain}
            title={d.domain}
            className="rounded-full bg-[var(--cat-card)] p-0.5 ring-1 ring-[var(--cat-card-border)]"
          >
            <BrandFavicon domain={d.domain} name={d.domain} color="#a1a1aa" size={LOGO} />
          </span>
        ))}
      </span>
      {lead && (
        <span className="min-w-0 truncate text-[12.5px] text-[var(--cat-ink-2)]">
          {lead.domain}
          {row.domains.length > 1 && (
            <span className="ml-1.5 text-[var(--cat-ink-3)]">+{row.domains.length - 1}</span>
          )}
        </span>
      )}
    </span>
  )
}

function Row({ row, rank }: { row: CategoryRow; rank: number }): JSX.Element {
  const perSite =
    row.domains.length > 0 ? Math.round((row.citations / row.domains.length) * 10) / 10 : 0
  // The leading category is highlighted, like the "you" row in a leaderboard.
  const lead = rank === 1 ? 'bg-[var(--cat-hover)]/60' : ''
  return (
    <tr className={`border-t border-[var(--cat-card-border)] ${lead}`}>
      <td className={`${TD} w-10 text-[12px] text-[var(--cat-ink-3)] tabular-nums`}>{rank}</td>
      <td className={`${TD} max-w-0`}>
        <CategoryCell row={row} />
      </td>
      <td
        className={`${TD} text-center text-[15px] font-medium text-[var(--cat-ink)] tabular-nums`}
      >
        {row.domains.length}
      </td>
      <td
        className={`${TD} text-center text-[15px] font-medium text-[var(--cat-ink)] tabular-nums`}
      >
        {row.citations}
      </td>
      <td
        className={`${TD} text-center text-[15px] font-medium text-[var(--cat-ink)] tabular-nums`}
      >
        {perSite}
      </td>
      <td className={`${TD} max-w-0 border-l border-[var(--cat-card-border)]`}>
        <TopSites row={row} />
      </td>
    </tr>
  )
}

/** One row per category: rank, name with its share bar, sites, citations, per-site and top sites. */
export function DomainCategoryTable({ rows }: { rows: CategoryRow[] }): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] table-fixed">
        <thead>
          <tr className="align-bottom">
            <th className={`${TH} w-10 text-left`}>#</th>
            <th className={`${TH} text-left`}>Category</th>
            <HeadCell icon={Globe} label="Sites" className="w-[90px]" />
            <HeadCell icon={Quote} label="Citations" className="w-[90px]" />
            <HeadCell icon={TrendingUp} label="Per site" className="w-[90px]" />
            <th className={`${TH} w-[30%] border-l border-[var(--cat-card-border)] text-left`}>
              <span className="inline-flex flex-col gap-1">
                <Star size={13} strokeWidth={2} />
                Top sites
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, CATEGORY_ROWS).map((row, i) => (
            <Row key={row.category} row={row} rank={i + 1} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
