import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'

/** Categories listed beside the bubbles; the rest fold into the footer line. */
export const LISTED = 5

/** Stacked tiles: each category's name, citations (share) and a thin bar in its colour. */
export function CategoryList({ rows }: { rows: CategoryRow[] }): JSX.Element {
  return (
    <ul className="flex min-w-0 flex-1 flex-col gap-2">
      {rows.slice(0, LISTED).map(row => {
        const { label, color } = DOMAIN_CATEGORIES[row.category]
        return (
          <li
            key={row.category}
            className="rounded-xl border border-[var(--cat-card-border)] px-3 py-2"
          >
            <p className="text-[11.5px] text-[var(--cat-ink-3)]">{label}</p>
            <p className="mt-0.5 text-[15px] font-semibold text-[var(--cat-ink)] tabular-nums">
              {row.citations}
              <span className="ml-1 text-[12px] font-normal text-[var(--cat-ink-3)]">
                ({row.share}%)
              </span>
            </p>
            <span className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-[var(--cat-hover)]">
              <span
                className="block h-full rounded-full"
                style={{ width: `${Math.max(row.share, 3)}%`, background: color }}
              />
            </span>
          </li>
        )
      })}
    </ul>
  )
}
