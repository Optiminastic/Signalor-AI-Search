'use client'

import { Fragment, useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { SEARCH_FIELD } from '@/features/catalyst/components/control-styles'
import {
  severityColor,
  statusColor,
} from '@/features/catalyst/components/site-audit/site-audit-styles'
import { SiteAuditPageDetail } from '@/features/catalyst/components/site-audit/SiteAuditPageDetail'
import { checkLabel } from '@/features/catalyst/site-audit-pages'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CodoseoCrawl, CodoseoPage } from '@/lib/api/siteAuditCodoseo'
import { ArrowUpRight, Search } from '@/lib/icons'

const HEADERS = ['Status', 'URL', 'Title', 'Words', 'Response', 'Issues']
const COLUMNS = HEADERS.length

interface SiteAuditPageTableProps {
  pages: CodoseoPage[]
  checks: CodoseoCrawl['checks']
  search: string
  onSearch: (value: string) => void
}

interface PageRowProps {
  page: CodoseoPage
  checks: CodoseoCrawl['checks']
  open: boolean
  onToggle: () => void
}

const TAG =
  'inline-flex items-center gap-0.5 rounded bg-[var(--cat-hover)] px-1.5 py-px text-[11px]'

interface IssueTagProps {
  id: string
  checks: CodoseoCrawl['checks']
}

/** One issue on a page; opens its action when there is one (the row itself expands). */
function IssueTag({ id, checks }: IssueTagProps): JSX.Element {
  const brandPath = useBrandPath()
  const label = checkLabel(id, checks)
  const color = severityColor(checks[id]?.severity ?? 'notice')
  const actionId = checks[id]?.action_id
  if (!actionId) {
    return (
      <span className={TAG} style={{ color }}>
        {label}
      </span>
    )
  }
  return (
    <TransitionLink
      href={brandPath(`tasks/${actionId}`)}
      onClick={e => e.stopPropagation()}
      title={`Open the action for "${label}"`}
      className={`${TAG} underline-offset-2 hover:underline`}
      style={{ color }}
    >
      {label}
      <ArrowUpRight size={11} />
    </TransitionLink>
  )
}

function IssueTags({
  ids,
  checks,
}: {
  ids: string[]
  checks: CodoseoCrawl['checks']
}): JSX.Element {
  return (
    <span className="flex flex-wrap gap-1">
      {ids.map(id => (
        <IssueTag key={id} id={id} checks={checks} />
      ))}
    </span>
  )
}

function PageRow({ page, checks, open, onToggle }: PageRowProps): JSX.Element {
  const cell = 'px-2.5 py-1.5 align-top'
  return (
    <Fragment>
      <tr
        onClick={onToggle}
        aria-expanded={open}
        className="cursor-pointer border-t border-[var(--cat-border)] hover:bg-[var(--cat-hover)]"
      >
        <td
          className={`${cell} font-semibold tabular-nums`}
          style={{ color: statusColor(page.status) }}
        >
          {page.status || '-'}
        </td>
        <td className={`${cell} max-w-[320px] break-all text-[var(--cat-ink)]`}>{page.url}</td>
        <td
          className={`${cell} max-w-[260px] truncate text-[var(--cat-ink-2)]`}
          title={page.title ?? ''}
        >
          {page.title ?? '-'}
        </td>
        <td className={`${cell} tabular-nums`}>{page.word_count ?? '-'}</td>
        <td className={`${cell} tabular-nums`}>
          {page.response_ms === null ? '-' : `${page.response_ms} ms`}
        </td>
        <td className={cell}>
          <IssueTags ids={page.issues} checks={checks} />
        </td>
      </tr>
      {open && (
        <tr className="bg-[var(--cat-hover)]">
          <td colSpan={COLUMNS}>
            <SiteAuditPageDetail page={page} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}

function SearchBox({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}): JSX.Element {
  return (
    <div className="relative w-full max-w-[320px]">
      <Search
        size={15}
        className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cat-ink-3)]"
      />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Filter by URL or title…"
        aria-label="Filter pages by URL or title"
        className={SEARCH_FIELD}
      />
    </div>
  )
}

function HeadRow(): JSX.Element {
  return (
    <tr className="bg-[var(--cat-hover)]">
      {HEADERS.map(h => (
        <th
          key={h}
          className="px-2.5 py-1.5 text-left font-medium whitespace-nowrap text-[var(--cat-ink-2)]"
        >
          {h}
        </th>
      ))}
    </tr>
  )
}

/** Searchable table of the filtered pages; a row opens everything CodoSEO recorded for it. */
export function SiteAuditPageTable({
  pages,
  checks,
  search,
  onSearch,
}: SiteAuditPageTableProps): JSX.Element {
  const [openUrl, setOpenUrl] = useState<string | null>(null)
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <SearchBox value={search} onChange={onSearch} />
      <div className="overflow-x-auto rounded-md border border-[var(--cat-border)]">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <HeadRow />
          </thead>
          <tbody>
            {pages.map(page => (
              <PageRow
                key={page.url}
                page={page}
                checks={checks}
                open={openUrl === page.url}
                onToggle={() => setOpenUrl(openUrl === page.url ? null : page.url)}
              />
            ))}
          </tbody>
        </table>
        {pages.length === 0 && (
          <p className="px-3 py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]">
            No pages match this filter.
          </p>
        )}
      </div>
    </div>
  )
}
