import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  basePath: string
  params: Record<string, string | undefined>
  page: number
  pageSize: number
  count: number
}

function href(basePath: string, params: Props['params'], page: number): string {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v && k !== 'page') q.set(k, v)
  if (page > 1) q.set('page', String(page))
  const s = q.toString()
  return s ? `${basePath}?${s}` : basePath
}

const btn = 'btn btn-sm'

export function Pagination({ basePath, params, page, pageSize, count }: Props): ReactNode {
  const pages = Math.max(1, Math.ceil(count / pageSize))
  const from = count === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(count, page * pageSize)
  return (
    <div className="text-ink-3 flex items-center justify-between gap-2 text-[13px]">
      <span className="tabular-nums">
        {from}–{to} of {count.toLocaleString('en-US')}
      </span>
      <div className="flex gap-1.5">
        {page > 1 ? (
          <Link className={btn} href={href(basePath, params, page - 1)}>
            Previous
          </Link>
        ) : null}
        {page < pages ? (
          <Link className={btn} href={href(basePath, params, page + 1)}>
            Next
          </Link>
        ) : null}
      </div>
    </div>
  )
}
