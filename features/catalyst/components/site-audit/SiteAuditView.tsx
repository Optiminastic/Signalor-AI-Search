'use client'

import { useMemo, useState } from 'react'

import { Pagination } from '@/components/base/pagination/pagination'
import { DataState } from '@/features/catalyst/components/DataState'
import { SiteAuditFacets } from '@/features/catalyst/components/site-audit/SiteAuditFacets'
import { SiteAuditPageTable } from '@/features/catalyst/components/site-audit/SiteAuditPageTable'
import { SiteAuditSummary } from '@/features/catalyst/components/site-audit/SiteAuditSummary'
import { SiteOneView } from '@/features/catalyst/components/siteone/SiteOneView'
import { pageCount, pageRows } from '@/features/catalyst/plan/plan-table'
import {
  filterPages,
  indexabilityFacets,
  issueFacets,
  statusFacets,
  type Facet,
} from '@/features/catalyst/site-audit-pages'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useSiteAuditCodoseo } from '@/hooks/useSiteAuditCodoseo'
import type { CodoseoCrawl, CodoseoPage } from '@/lib/api/siteAuditCodoseo'

type Selection = Pick<Facet, 'group' | 'value'>
const ALL: Selection = { group: 'all', value: '' }
/** Table rows per page: a 100-page crawl is four pages. */
const ROWS_PER_PAGE = 25

/** Filter, search and page state; a new filter or search goes back to page 1. */
function useExplorer(crawl: CodoseoCrawl): {
  facet: Selection
  select: (f: Selection) => void
  search: string
  onSearch: (v: string) => void
  page: number
  setPage: (p: number) => void
  matching: CodoseoPage[]
} {
  const [facet, setFacet] = useState<Selection>(ALL)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const matching = useMemo(() => filterPages(crawl.pages, facet, search), [crawl, facet, search])
  const select = (f: Selection): void => {
    setFacet(f)
    setPage(1)
  }
  const onSearch = (v: string): void => {
    setSearch(v)
    setPage(1)
  }
  return { facet, select, search, onSearch, page, setPage, matching }
}

function Explorer({ crawl }: { crawl: CodoseoCrawl }): JSX.Element {
  const state = useExplorer(crawl)
  const sections = useMemo(
    () => [
      { title: 'Response codes', facets: statusFacets(crawl.pages) },
      { title: 'Indexability', facets: indexabilityFacets(crawl.pages) },
      { title: 'Issues', facets: issueFacets(crawl) },
    ],
    [crawl],
  )
  const total = state.matching.length
  return (
    <div className="grid gap-5 md:grid-cols-[240px_1fr]">
      <SiteAuditFacets
        sections={sections}
        total={crawl.pages.length}
        active={state.facet}
        onSelect={state.select}
      />
      <div className="flex min-w-0 flex-col gap-3">
        <SiteAuditPageTable
          pages={pageRows(state.matching, state.page, ROWS_PER_PAGE)}
          checks={crawl.checks}
          search={state.search}
          onSearch={state.onSearch}
        />
        <Pager page={state.page} total={total} onChange={state.setPage} />
      </div>
    </div>
  )
}

interface PagerProps {
  page: number
  total: number
  onChange: (page: number) => void
}

/** "Showing 26-50 of 100" with page buttons; nothing when everything fits on one page. */
function Pager({ page, total, onChange }: PagerProps): JSX.Element | null {
  const pages = pageCount(total, ROWS_PER_PAGE)
  if (pages <= 1) return null
  const at = Math.min(page, pages)
  const first = (at - 1) * ROWS_PER_PAGE + 1
  const last = Math.min(at * ROWS_PER_PAGE, total)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        Showing {first}-{last} of {total} pages
      </span>
      <Pagination page={at} totalPages={pages} onChange={onChange} />
    </div>
  )
}

/**
 * Website > Health: CodoSEO's crawl of the active brand's site from its latest analysis.
 * Runs made before the Site Audit (or while it is switched off) have no crawl, so they
 * keep the SiteOne health report they always had.
 */
export function SiteAuditView(): JSX.Element {
  const { slug, isLoading: projectLoading } = useActiveProject()
  const { data, isLoading, isError } = useSiteAuditCodoseo(slug)
  if (slug && !projectLoading && !isLoading && !isError && !data) return <SiteOneView />
  return (
    <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pb-6">
      <DataState
        isLoading={projectLoading || isLoading}
        isError={isError}
        isEmpty={!slug || !data}
        emptyTitle="No site audit yet"
        emptyHint="Run a new analysis: the site audit crawls your pages and lists every issue here."
      >
        {data && (
          <>
            <SiteAuditSummary crawl={data} />
            <Explorer crawl={data} />
          </>
        )}
      </DataState>
    </div>
  )
}
