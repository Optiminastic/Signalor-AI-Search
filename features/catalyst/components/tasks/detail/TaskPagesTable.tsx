'use client'

import { useState, type ReactNode } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { PLAN_FIELD, PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import {
  findPages,
  pagePath,
  pagesCsv,
} from '@/features/catalyst/components/tasks/detail/action-page-model'
import {
  textsCsv,
  type PageTexts,
} from '@/features/catalyst/components/tasks/detail/page-texts-model'
import { PageTextRow } from '@/features/catalyst/components/tasks/detail/PageTextRow'
import { WriteTextsBar } from '@/features/catalyst/components/tasks/detail/WriteTextsBar'
import { usePageTexts } from '@/hooks/usePageTexts'
import { downloadCsv } from '@/lib/download-csv'
import { Download, ExternalLink } from '@/lib/icons'

const CHECKBOX = 'size-4 shrink-0 accent-[#e04a3d]'

interface PageRowProps {
  url: string
  checked: boolean
  onToggle: () => void
  /** What was read on the page, under its address. */
  detail: ReactNode
}

function PageRow({ url, checked, onToggle, detail }: PageRowProps): JSX.Element {
  return (
    <li className="border-t border-[var(--cat-border)] px-5 py-2.5 transition-colors hover:bg-[var(--cat-hover)]/50">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          aria-label={`Select ${url}`}
          className={CHECKBOX}
        />
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          title={url}
          className="group flex min-w-0 flex-1 items-center gap-1.5 font-mono text-[12.5px] text-[var(--cat-ink)]"
        >
          <span className="truncate group-hover:underline">{pagePath(url)}</span>
          <ExternalLink size={12} className="shrink-0 text-[var(--cat-ink-3)]" aria-hidden />
        </a>
        <CopyButton text={url} label="Copy address" iconOnly />
      </div>
      {detail && <div className="pl-7">{detail}</div>}
    </li>
  )
}

/** Which pages are ticked. All of them to begin with: the fix is for every page. */
function useSelection(pages: string[]): {
  isOn: (url: string) => boolean
  toggle: (url: string) => void
  setMany: (urls: string[], on: boolean) => void
} {
  const [off, setOff] = useState<ReadonlySet<string>>(new Set())
  const setMany = (urls: string[], on: boolean): void => {
    const next = new Set(off)
    for (const url of urls) {
      if (on) next.delete(url)
      else next.add(url)
    }
    setOff(next)
  }
  const isOn = (url: string): boolean => pages.includes(url) && !off.has(url)
  return { isOn, setMany, toggle: url => setMany([url], !isOn(url)) }
}

interface ToolbarProps {
  query: string
  onQuery: (query: string) => void
  onExport: () => void
  disabled: boolean
}

function Toolbar({ query, onQuery, onExport, disabled }: ToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2 pb-4">
      <input
        type="search"
        value={query}
        onChange={e => onQuery(e.target.value)}
        placeholder="Search pages..."
        aria-label="Search pages"
        className={`${PLAN_FIELD} min-w-40 flex-1`}
      />
      <button type="button" onClick={onExport} disabled={disabled} className={PLAN_OUTLINE_BUTTON}>
        <Download size={14} aria-hidden />
        Export CSV
      </button>
    </div>
  )
}

interface PageRowsProps {
  pages: string[]
  isOn: (url: string) => boolean
  onToggle: (url: string) => void
  detailOf: (url: string) => ReactNode
}

function PageRows({ pages, isOn, onToggle, detailOf }: PageRowsProps): JSX.Element {
  if (pages.length === 0) {
    return (
      <p className="border-t border-[var(--cat-border)] px-5 py-6 text-center text-[13px] text-[var(--cat-ink-3)]">
        No page matches your search.
      </p>
    )
  }
  return (
    <ul>
      {pages.map(url => (
        <PageRow
          key={url}
          url={url}
          checked={isOn(url)}
          onToggle={() => onToggle(url)}
          detail={detailOf(url)}
        />
      ))}
    </ul>
  )
}

interface FooterProps {
  shown: number
  total: number
  selected: string[]
}

function Footer({ shown, total, selected }: FooterProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-[var(--cat-border)] bg-[var(--cat-hover)]/50 px-5 py-3">
      <span className="text-[12.5px] text-[var(--cat-ink-2)] tabular-nums">
        Showing {shown} of {total} · {selected.length} selected
      </span>
      <CopyButton text={selected.join('\n')} label="Copy selected pages" />
    </div>
  )
}

interface TaskPagesTableProps {
  pages: string[]
  problem: string
  recId: number | null
  /** The title, summary or status read on each page, when the finding is about one. */
  texts: PageTexts | null
}

/** Rows, file and offer for a finding about titles or summaries; plain addresses otherwise. */
function useTextColumns({ pages, problem, recId, texts }: TaskPagesTableProps): {
  detailOf: (url: string) => ReactNode
  csvOf: (selected: string[]) => string
  bar: ReactNode
} {
  const state = usePageTexts(recId, texts)
  if (!texts) return { detailOf: () => null, csvOf: urls => pagesCsv(urls, problem), bar: null }
  const { field, current } = texts
  if (field === 'status') {
    return {
      detailOf: url => current[url] && <StatusNote status={current[url]} />,
      csvOf: urls => pagesCsv(urls, problem),
      bar: null,
    }
  }
  const missing = pages.filter(url => url in current && !(url in state.proposed)).length
  return {
    detailOf: url =>
      url in current && (
        <PageTextRow
          url={url}
          field={field}
          current={current[url]}
          proposed={state.proposed[url]}
          onEdit={text => state.edit(url, text)}
        />
      ),
    csvOf: urls => textsCsv(urls, current, state.proposed),
    bar: <WriteTextsBar field={field} state={state} missing={missing} />,
  }
}

function StatusNote({ status }: { status: string }): JSX.Element {
  return <p className="text-[12.5px] text-[var(--cat-ink-2)]">Answers with error {status}</p>
}

/** Every page to fix: search them, pick some, then copy or export the list for a developer. */
export function TaskPagesTable(props: TaskPagesTableProps): JSX.Element {
  const { pages } = props
  const [query, setQuery] = useState('')
  const { isOn, toggle, setMany } = useSelection(pages)
  const { detailOf, csvOf, bar } = useTextColumns(props)
  const shown = findPages(pages, query)
  const selected = pages.filter(isOn)
  const allOn = shown.length > 0 && shown.every(isOn)

  return (
    <div className="-mx-5 -mb-5">
      {bar}
      <div className="px-5">
        <Toolbar
          query={query}
          onQuery={setQuery}
          disabled={selected.length === 0}
          onExport={() => downloadCsv('pages-to-fix.csv', csvOf(selected))}
        />
      </div>
      <label className="flex items-center gap-3 border-t border-[var(--cat-border)] bg-[var(--cat-hover)]/50 px-5 py-2 text-[12px] font-medium text-[var(--cat-ink-2)]">
        <input
          type="checkbox"
          checked={allOn}
          onChange={() => setMany(shown, !allOn)}
          className={CHECKBOX}
        />
        Page
      </label>
      <PageRows pages={shown} isOn={isOn} onToggle={toggle} detailOf={detailOf} />
      <Footer shown={shown.length} total={pages.length} selected={selected} />
    </div>
  )
}
