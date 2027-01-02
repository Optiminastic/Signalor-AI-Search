'use client'

import { useState } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { PLAN_FIELD, PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import {
  findPages,
  pagePath,
  pagesCsv,
} from '@/features/catalyst/components/tasks/detail/action-page-model'
import { downloadCsv } from '@/lib/download-csv'
import { Download, ExternalLink } from '@/lib/icons'

const CHECKBOX = 'size-4 shrink-0 accent-[#e04a3d]'

interface PageRowProps {
  url: string
  checked: boolean
  onToggle: () => void
}

function PageRow({ url, checked, onToggle }: PageRowProps): JSX.Element {
  return (
    <li className="flex items-center gap-3 border-t border-[var(--cat-border)] px-5 py-2.5 transition-colors hover:bg-[var(--cat-hover)]/50">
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
}

function PageRows({ pages, isOn, onToggle }: PageRowsProps): JSX.Element {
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
        <PageRow key={url} url={url} checked={isOn(url)} onToggle={() => onToggle(url)} />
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

/** Every page to fix: search them, pick some, then copy or export the list for a developer. */
export function TaskPagesTable({
  pages,
  problem,
}: {
  pages: string[]
  problem: string
}): JSX.Element {
  const [query, setQuery] = useState('')
  const { isOn, toggle, setMany } = useSelection(pages)
  const shown = findPages(pages, query)
  const selected = pages.filter(isOn)
  const allOn = shown.length > 0 && shown.every(isOn)

  return (
    <div className="-mx-5 -mb-5">
      <div className="px-5">
        <Toolbar
          query={query}
          onQuery={setQuery}
          disabled={selected.length === 0}
          onExport={() => downloadCsv('pages-to-fix.csv', pagesCsv(selected, problem))}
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
      <PageRows pages={shown} isOn={isOn} onToggle={toggle} />
      <Footer shown={shown.length} total={pages.length} selected={selected} />
    </div>
  )
}
