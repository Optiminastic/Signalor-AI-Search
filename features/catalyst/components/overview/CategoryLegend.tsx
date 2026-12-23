import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'
import { formatShare } from '@/features/catalyst/format-share'

const TH = 'pb-2 text-[11.5px] font-medium text-[var(--cat-ink-3)]'
const TD = 'border-t border-[var(--cat-border)] py-2'

/** Each kind of site with how many there are and their share of citations, biggest first. */
export function CategoryLegend({ rows }: { rows: CategoryRow[] }): JSX.Element {
  return (
    <table className="w-full text-[13px]">
      <thead>
        <tr>
          <th scope="col" className={`${TH} text-left`}>
            Type
          </th>
          <th scope="col" className={`${TH} w-16 text-right`}>
            Sites
          </th>
          <th scope="col" className={`${TH} w-36 text-right`}>
            Share of citations
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => {
          const { label, color } = DOMAIN_CATEGORIES[row.category]
          return (
            <tr key={row.category}>
              <td className={TD}>
                <span className="flex items-center gap-2.5 text-[var(--cat-ink-2)]">
                  <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
                  {label}
                </span>
              </td>
              <td className={`${TD} text-right text-[var(--cat-ink-3)] tabular-nums`}>
                {row.domains.length}
              </td>
              <td className={`${TD} text-right font-semibold text-[var(--cat-ink)] tabular-nums`}>
                {formatShare(row.share)}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
