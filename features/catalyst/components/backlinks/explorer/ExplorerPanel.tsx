'use client'

import type { ReactNode } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { NEG } from '@/features/catalyst/constants'
import { explorerErrorMessage, useExplorerPage } from '@/hooks/useBacklinkExplorer'
import type { ExplorerPage, ExplorerSection } from '@/lib/api/backlinkExplorer'
import { Download } from '@/lib/icons'

import { useBrandSite } from '../marketplace/useBrandSite'
import { Pager } from '../Pager'
import { downloadCsv, formatCount, toCsv } from '../profile/profile-format'

import { DomainPicker } from './DomainPicker'
import { ExplorerSearch } from './ExplorerSearch'
import { ExplorerTable, type ExplorerColumn } from './ExplorerTable'
import { FilterTags } from './FilterTags'
import { useBacklinkNav, type BacklinkNav } from './useBacklinkNav'

export interface ExplorerPanelProps<S extends ExplorerSection, Row> {
  section: S
  /** Columns, built with the navigation so cells can link to other views. */
  columns: (nav: BacklinkNav) => ExplorerColumn<Row>[]
  searchPlaceholder: string
  /** Extra filter controls for this section. */
  controls?: (nav: BacklinkNav) => ReactNode
  emptyHint: string
  /** Centre each row's cells (see ExplorerTable). */
  centered?: boolean
}

function exportPage<Row>(columns: ExplorerColumn<Row>[], rows: Row[], name: string): void {
  const csv = toCsv(
    columns.map(c => c.label),
    rows.map(r => columns.map(c => c.csv(r))),
  )
  downloadCsv(name, csv)
}

interface ToolbarProps {
  nav: BacklinkNav
  data: ExplorerPage<ExplorerSection> | undefined
  placeholder: string
  controls: ReactNode
  onExport: (() => void) | null
}

function Toolbar({ nav, data, placeholder, controls, onExport }: ToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cat-border)] px-4 py-3">
      <DomainPicker
        domains={data?.domains ?? []}
        value={nav.domain || (data?.domain ?? '')}
        onChange={domain => nav.go({ domain, filters: {} })}
      />
      <ExplorerSearch
        key={nav.filters.q ?? ''}
        value={nav.filters.q ?? ''}
        placeholder={placeholder}
        onCommit={q => nav.setFilters({ q: q || undefined })}
      />
      {controls}
      <span className="ml-auto text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        {data ? `${formatCount(data.total)} results` : ''}
      </span>
      <button
        type="button"
        onClick={onExport ?? undefined}
        disabled={!onExport}
        className="flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-40"
      >
        <Download size={14} aria-hidden />
        Export
      </button>
    </div>
  )
}

interface ResultsProps<Row> {
  nav: BacklinkNav
  columns: ExplorerColumn<Row>[]
  rows: Row[]
  data: ExplorerPage<ExplorerSection> | undefined
  emptyHint: string
  isLoading: boolean
  centered?: boolean
}

function Results<Row>(props: ResultsProps<Row>): JSX.Element {
  const { nav, columns, rows, data } = props
  return (
    <>
      <DataState
        isLoading={props.isLoading}
        skeleton={<SkeletonTable rows={12} columns={['w-24', 'w-14', 'w-16', 'w-20']} />}
        isEmpty={rows.length === 0}
        emptyTitle="Nothing to show"
        emptyHint={props.emptyHint}
      >
        <ExplorerTable
          columns={columns}
          rows={rows}
          centered={props.centered}
          view={{
            sort: nav.filters.sort ?? data?.sort ?? '',
            onSort: sort => nav.setFilters({ sort }),
          }}
        />
      </DataState>
      {data && (
        <div className="px-4 pb-4">
          <Pager
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onPage={page => nav.setFilters({ page: String(page) })}
          />
        </div>
      )}
    </>
  )
}

/** One explorer tab: toolbar, active filters, server-sorted table and pager. */
export function ExplorerPanel<S extends ExplorerSection, Row>(
  props: ExplorerPanelProps<S, Row>,
): JSX.Element {
  const nav = useBacklinkNav()
  const { slug } = useBrandSite()
  const params = nav.domain ? { domain: nav.domain, ...nav.filters } : nav.filters
  const query = useExplorerPage(slug, props.section, params)
  const columns = props.columns(nav)
  const rows = (query.data?.rows ?? []) as Row[]
  const onExport = rows.length ? () => exportPage(columns, rows, `${props.section}.csv`) : null
  return (
    <Card className="!p-0">
      <Toolbar
        nav={nav}
        data={query.data}
        placeholder={props.searchPlaceholder}
        controls={props.controls?.(nav)}
        onExport={onExport}
      />
      <FilterTags filters={nav.filters} onClear={key => nav.setFilters({ [key]: undefined })} />
      {query.isError && (
        <p role="alert" className="px-4 pt-3 text-[12.5px]" style={{ color: NEG }}>
          {explorerErrorMessage(query.error)}
        </p>
      )}
      <Results
        nav={nav}
        columns={columns}
        rows={rows}
        data={query.data}
        emptyHint={query.isError ? 'Nothing loaded.' : props.emptyHint}
        isLoading={query.isLoading}
        centered={props.centered}
      />
    </Card>
  )
}
