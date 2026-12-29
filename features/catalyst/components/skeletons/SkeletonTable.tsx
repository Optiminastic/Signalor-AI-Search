import { Bone } from '@/features/catalyst/components/Bone'

const FIRST = ['w-3/5', 'w-4/5', 'w-1/2', 'w-2/3', 'w-3/4']

interface SkeletonTableProps {
  rows: number
  /** Width of each column after the first, e.g. "w-12". Narrow cards keep only the last. */
  columns: string[]
  /** Row height, e.g. "h-11". */
  row?: string
  /** A square before the first column, where the table has a logo. */
  logo?: boolean
}

/** A table while it loads: its header, then rows with the same height and columns. */
export function SkeletonTable({
  rows,
  columns,
  row = 'h-11',
  logo = false,
}: SkeletonTableProps): JSX.Element {
  const last = columns.length - 1
  const shown = (i: number): string => (i === last ? '' : 'hidden @2xl:block')
  return (
    <div className="@container">
      <div className="flex h-10 items-center gap-6 border-b border-[var(--cat-border)] px-4">
        <Bone className="mr-auto h-3 w-16" />
        {columns.map((width, i) => (
          <Bone key={i} className={`h-3 ${width} ${shown(i)}`} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className={`flex items-center gap-6 border-b border-[var(--cat-border)] px-4 last:border-b-0 ${row}`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2.5">
            {logo && <Bone className="size-5 rounded-md" />}
            <Bone className={`h-3 shrink ${FIRST[r % FIRST.length]}`} />
          </span>
          {columns.map((width, i) => (
            <Bone key={i} className={`h-3 ${width} ${shown(i)}`} />
          ))}
        </div>
      ))}
    </div>
  )
}
