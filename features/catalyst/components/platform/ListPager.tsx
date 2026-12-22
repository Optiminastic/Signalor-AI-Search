import { PAGE_SIZES, type PageSize } from '@/lib/api/paging'
import { ChevronLeft, ChevronRight } from '@/lib/icons'

const STEP =
  'grid size-8 cursor-pointer place-items-center rounded-md text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-40'

interface ListPagerProps {
  /** Names the pager for screen readers, e.g. "Activity pages". */
  label: string
  page: number
  pageSize: PageSize
  total: number
  onChange: (page: number, pageSize: PageSize) => void
}

function PageSizeSelect({
  pageSize,
  onChange,
}: Omit<ListPagerProps, 'total' | 'page' | 'label'>): JSX.Element {
  return (
    <label className="flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
      Show
      <select
        value={pageSize}
        onChange={e => onChange(1, Number(e.target.value) as PageSize)}
        className="h-8 cursor-pointer rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2 text-[12.5px] font-medium text-[var(--cat-ink)] outline-none focus-visible:ring-2 focus-visible:ring-[#e04a3d]/40"
      >
        {PAGE_SIZES.map(size => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
      per page
    </label>
  )
}

function PageSteps({
  page,
  pageSize,
  total,
  onChange,
}: Omit<ListPagerProps, 'label'>): JSX.Element {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <div className="flex items-center gap-2">
      <span className="text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">
        {from}–{to} of {total}
      </span>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1, pageSize)}
        className={STEP}
      >
        <ChevronLeft size={15} />
      </button>
      <span className="text-[12.5px] text-[var(--cat-ink-2)] tabular-nums">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => onChange(page + 1, pageSize)}
        className={STEP}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  )
}

/** "Show 25 / 50 / 100 per page", the range shown, and previous / next. */
export function ListPager({ label, ...props }: ListPagerProps): JSX.Element {
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cat-border)] px-4 py-2.5"
    >
      <PageSizeSelect pageSize={props.pageSize} onChange={props.onChange} />
      <PageSteps {...props} />
    </nav>
  )
}
