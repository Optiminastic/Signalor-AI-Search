import { ChevronLeft, ChevronRight } from '@/lib/icons'

const PAGE_BUTTON =
  'grid size-8 place-items-center rounded-md text-[12.5px] tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40'

interface PagerProps {
  page: number
  pages: number
  total: number
  onPage: (page: number) => void
}

function PageNumbers({ page, pages, onPage }: Omit<PagerProps, 'total'>): JSX.Element {
  return (
    <>
      {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
        <button
          key={n}
          type="button"
          aria-current={n === page ? 'page' : undefined}
          onClick={() => onPage(n)}
          className={`${PAGE_BUTTON} ${n === page ? 'bg-[#e04a3d] font-semibold text-white' : 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'}`}
        >
          {n}
        </button>
      ))}
    </>
  )
}

/** Page numbers with previous / next, under the table when it runs past one page. */
export function Pager({ page, pages, total, onPage }: PagerProps): JSX.Element {
  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-between gap-3 border-t border-[var(--cat-card-border)] px-4 py-2.5"
    >
      <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        {total} deliverables · 10 per page
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className={`${PAGE_BUTTON} hover:bg-[var(--cat-hover)]`}
        >
          <ChevronLeft size={15} />
        </button>
        <PageNumbers page={page} pages={pages} onPage={onPage} />
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className={`${PAGE_BUTTON} hover:bg-[var(--cat-hover)]`}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  )
}
