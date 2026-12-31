'use client'

import type { ReactNode } from 'react'

export interface ExplorerColumn<Row> {
  key: string
  label: string
  numeric?: boolean
  /** Shown only when the table is wide enough for every column. */
  extra?: boolean
  /** Server sort key this header switches to, when the column can be sorted. */
  sort?: string
  render: (row: Row) => ReactNode
  csv: (row: Row) => string | number
}

interface ExplorerTableProps<Row> {
  columns: ExplorerColumn<Row>[]
  rows: Row[]
  view: { sort: string; onSort: (sort: string) => void }
  /** Centre each row's cells on one line instead of aligning them to the top. */
  centered?: boolean
}

/** Hides an `extra` column on a narrow table. */
const EXTRA = 'hidden @[1100px]:table-cell'

function Head<Row>({
  columns,
  view,
}: Pick<ExplorerTableProps<Row>, 'columns' | 'view'>): JSX.Element {
  return (
    <tr className="border-b border-[var(--cat-border)] text-[12px] text-[var(--cat-ink-3)]">
      {columns.map(c => {
        const active = c.sort !== undefined && c.sort === view.sort
        return (
          <th
            key={c.key}
            scope="col"
            aria-sort={active ? 'descending' : undefined}
            className={`px-4 py-2.5 font-medium whitespace-nowrap ${c.numeric ? 'text-right' : 'text-left'} ${c.extra ? EXTRA : ''}`}
          >
            {c.sort ? (
              <button
                type="button"
                onClick={() => view.onSort(c.sort as string)}
                className={`hover:text-[var(--cat-ink)] ${active ? 'text-[var(--cat-ink)]' : ''}`}
              >
                {active ? '↓ ' : ''}
                {c.label}
              </button>
            ) : (
              c.label
            )}
          </th>
        )
      })}
    </tr>
  )
}

/** A server-sorted table: clicking a sortable header asks the server for that order. */
export function ExplorerTable<Row>(props: ExplorerTableProps<Row>): JSX.Element {
  const { columns, rows, view, centered = false } = props
  return (
    <div className="@container overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <Head columns={columns} view={view} />
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className={`border-b border-[var(--cat-border)] last:border-0 hover:bg-[var(--cat-hover)] ${centered ? 'h-[58px] align-middle' : 'align-top'}`}
            >
              {columns.map(c => (
                <td
                  key={c.key}
                  className={`px-4 py-2.5 text-[var(--cat-ink)] tabular-nums ${c.numeric ? 'text-right whitespace-nowrap' : 'max-w-[420px] text-left [overflow-wrap:anywhere]'} ${c.extra ? EXTRA : ''}`}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface ColumnSpec<Row> {
  key: string
  label: string
  get: (row: Row) => number | string | null
  sort?: string
  render?: (row: Row) => ReactNode
}

/** A right-aligned column (counts, scores, dates). */
export function numericColumn<Row>(spec: ColumnSpec<Row>): ExplorerColumn<Row> {
  return {
    key: spec.key,
    label: spec.label,
    numeric: true,
    sort: spec.sort,
    render: spec.render ?? (r => spec.get(r) ?? '—'),
    csv: r => spec.get(r) ?? '',
  }
}
