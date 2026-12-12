'use client'

import { useMemo, useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { profileErrorKind, useBacklinkTable } from '@/hooks/useBacklinkProfile'
import type { ProfileTable as Table, ProfileTableKind } from '@/lib/api/backlinkProfile'
import { Download, Search } from '@/lib/icons'

import { cellText, COLUMNS, compare, DEFAULT_SORT, type Cell, type Column } from './profile-columns'
import { downloadCsv, formatCount, toCsv } from './profile-format'
import { Segmented } from './Segmented'

const KINDS: { value: ProfileTableKind; label: string }[] = [
  { value: 'links', label: 'Links' },
  { value: 'domains', label: 'Referring domains' },
  { value: 'pages', label: 'Top pages' },
]

type Row = Record<string, Cell>
interface Sort {
  key: string
  desc: boolean
}

/** Filter by any column's text, then sort by the chosen column. */
export function visibleRows(
  rows: Row[],
  columns: Column[],
  { query, sort }: { query: string; sort: Sort },
): Row[] {
  const q = query.trim().toLowerCase()
  const filtered = q
    ? rows.filter(r =>
        columns.some(c =>
          String(c.value(r) ?? '')
            .toLowerCase()
            .includes(q),
        ),
      )
    : rows
  const col = columns.find(c => c.key === sort.key) ?? columns[0]
  return [...filtered].sort((a, b) => compare(col.value(a), col.value(b)) * (sort.desc ? -1 : 1))
}

interface ToolbarProps {
  kind: ProfileTableKind
  onKind: (k: ProfileTableKind) => void
  query: string
  onQuery: (q: string) => void
  count: string
  onExport: (() => void) | null
}

function Toolbar({ kind, onKind, query, onQuery, count, onExport }: ToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-[var(--cat-border)] px-4 py-3">
      <Segmented label="Backlink table" options={KINDS} value={kind} onChange={onKind} />
      <label className="flex h-8 min-w-[180px] flex-1 items-center gap-2 rounded-md border border-[var(--cat-border)] px-2.5 text-[13px] sm:max-w-[280px]">
        <Search size={14} className="shrink-0 text-[var(--cat-ink-3)]" aria-hidden />
        <input
          value={query}
          onChange={e => onQuery(e.target.value)}
          placeholder="Filter"
          aria-label="Filter rows"
          className="w-full bg-transparent text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)]"
        />
      </label>
      <span className="ml-auto text-[12px] text-[var(--cat-ink-3)]">{count}</span>
      <button
        type="button"
        onClick={onExport ?? undefined}
        disabled={!onExport}
        className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-track)] disabled:opacity-40"
      >
        <Download size={14} aria-hidden />
        Export
      </button>
    </div>
  )
}

function sortArrow(sort: Sort, key: string): string {
  if (sort.key !== key) return ''
  return sort.desc ? '↓ ' : '↑ '
}

function HeadRow({
  columns,
  sort,
  onSort,
}: {
  columns: Column[]
  sort: Sort
  onSort: (key: string) => void
}): JSX.Element {
  return (
    <tr className="border-b border-[var(--cat-border)] text-[12px] text-[var(--cat-ink-3)]">
      {columns.map(c => {
        const active = sort.key === c.key
        const direction = sort.desc ? 'descending' : 'ascending'
        return (
          <th
            key={c.key}
            scope="col"
            aria-sort={active ? direction : undefined}
            className={`px-4 py-2.5 font-medium ${c.numeric ? 'text-right' : 'text-left'}`}
          >
            <button
              type="button"
              onClick={() => onSort(c.key)}
              className={`hover:text-[var(--cat-ink)] ${active ? 'text-[var(--cat-ink)]' : ''}`}
            >
              {sortArrow(sort, c.key)}
              {c.label}
            </button>
          </th>
        )
      })}
    </tr>
  )
}

function Body({ rows, columns }: { rows: Row[]; columns: Column[] }): JSX.Element {
  return (
    <tbody>
      {rows.map((r, i) => (
        <tr
          key={`${String(columns[0].value(r))}-${i}`}
          className="border-b border-[var(--cat-border)] last:border-0 hover:bg-[var(--cat-track)]/40"
        >
          {columns.map(c => (
            <td
              key={c.key}
              className={`px-4 py-2.5 text-[var(--cat-ink)] tabular-nums ${c.numeric ? 'text-right' : 'max-w-[360px] text-left'}`}
            >
              {cellText(c, r)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}

function emptyCopy(notConfigured: boolean, filtered: boolean): { title: string; hint: string } {
  if (notConfigured) {
    return {
      title: 'Backlink data isn’t connected yet',
      hint: 'Ask your Signalor admin to set up DataForSEO.',
    }
  }
  return {
    title: 'Nothing to show',
    hint: filtered ? 'No rows match this filter.' : 'No backlinks found for this domain yet.',
  }
}

interface TableState {
  kind: ProfileTableKind
  changeKind: (k: ProfileTableKind) => void
  query: string
  setQuery: (q: string) => void
  sort: Sort
  toggleSort: (key: string) => void
  columns: Column[]
  rows: Row[]
  count: string
  isLoading: boolean
  failed: boolean
  empty: { title: string; hint: string }
  isEmpty: boolean
}

function useTableState(slug: string, domain: string): TableState {
  const [kind, setKind] = useState<ProfileTableKind>('domains')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>({ key: DEFAULT_SORT.domains, desc: true })
  const { data, isLoading, isError, error } = useBacklinkTable(slug, domain, kind)
  const columns = COLUMNS[kind]
  const rows = useMemo(() => {
    const loaded = data?.kind === kind ? (data.rows as unknown as Row[]) : []
    return visibleRows(loaded, columns, { query, sort })
  }, [data, kind, columns, query, sort])
  const notConfigured = isError && profileErrorKind(error) === 'not_configured'
  return {
    kind,
    changeKind: (k: ProfileTableKind) => {
      setKind(k)
      setSort({ key: DEFAULT_SORT[k], desc: true })
    },
    query,
    setQuery,
    sort,
    toggleSort: (key: string) => setSort(s => ({ key, desc: s.key === key ? !s.desc : true })),
    columns,
    rows,
    count: data ? `Top ${rows.length} of ${formatCount((data as Table).total)}` : '',
    isLoading,
    failed: isError && !notConfigured,
    empty: emptyCopy(notConfigured, Boolean(query)),
    isEmpty: notConfigured || (!isLoading && rows.length === 0),
  }
}

/** Who links here: links, referring domains or top pages, with filter, sort and export. */
export function ProfileTable({ slug, domain }: { slug: string; domain: string }): JSX.Element {
  const t = useTableState(slug, domain)
  const exportCsv = (): void =>
    downloadCsv(
      `${domain}-${t.kind}.csv`,
      toCsv(
        t.columns.map(c => c.label),
        t.rows.map(r => t.columns.map(c => c.value(r))),
      ),
    )

  return (
    <div>
      <Toolbar
        kind={t.kind}
        onKind={t.changeKind}
        query={t.query}
        onQuery={t.setQuery}
        count={t.count}
        onExport={t.rows.length > 0 ? exportCsv : null}
      />
      <DataState
        isLoading={t.isLoading}
        isError={t.failed}
        isEmpty={t.isEmpty}
        emptyTitle={t.empty.title}
        emptyHint={t.empty.hint}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[13px]">
            <thead>
              <HeadRow columns={t.columns} sort={t.sort} onSort={t.toggleSort} />
            </thead>
            <Body rows={t.rows} columns={t.columns} />
          </table>
        </div>
      </DataState>
    </div>
  )
}
