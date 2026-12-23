import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'
import { formatShare } from '@/features/catalyst/format-share'

/** Each kind of site with its share of citations, biggest first (read-only). */
export function CategoryLegend({ rows }: { rows: CategoryRow[] }): JSX.Element {
  return (
    <ul className="flex w-full flex-col">
      {rows.map(row => {
        const { label, color } = DOMAIN_CATEGORIES[row.category]
        return (
          <li
            key={row.category}
            className="flex items-center gap-2.5 border-b border-[var(--cat-border)] py-2 text-[13px] last:border-b-0"
          >
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
            <span className="min-w-0 flex-1 truncate text-[var(--cat-ink-2)]">{label}</span>
            <span className="text-[var(--cat-ink-3)] tabular-nums">
              {row.domains.length} {row.domains.length === 1 ? 'site' : 'sites'}
            </span>
            <span className="w-11 text-right font-semibold text-[var(--cat-ink)] tabular-nums">
              {formatShare(row.share)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
