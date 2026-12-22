'use client'

interface PagerProps {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
}

/** Previous / Next with "Page n of m"; hidden when everything fits on one page. */
export function Pager({ page, pageSize, total, onPage }: PagerProps): JSX.Element | null {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  const button =
    'h-[30px] rounded-lg border border-[var(--cat-card-border)] px-3 text-[12.5px] text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-40'
  return (
    <div className="flex items-center justify-end gap-2 pt-3 text-[12.5px] text-[var(--cat-ink-3)]">
      Page {page} of {pages}
      <button
        type="button"
        className={button}
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </button>
      <button
        type="button"
        className={button}
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        Next
      </button>
    </div>
  )
}
