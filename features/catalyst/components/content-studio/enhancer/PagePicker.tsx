'use client'

import { useCallback, useMemo, useRef, useState } from 'react'

import { useDismissable } from '@/hooks/useDismissable'
import { Check, ChevronDown, Globe, Search } from '@/lib/icons'

import type { PageSectionsState } from './usePageSections'

interface PageOption {
  url: string
  path: string
  title: string
  score: number | null
}

interface PagePickerProps {
  state: PageSectionsState
}

/** Lists this long get a search box; shorter ones are quicker to scan by eye. */
const SEARCH_FROM = 8

function optionsFor(state: PageSectionsState): PageOption[] {
  const known = state.pages.some(p => p.url === state.url)
  const extra =
    !known && state.url ? [{ url: state.url, path: state.url, title: '', score: null }] : []
  return [...extra, ...state.pages]
}

function matches(option: PageOption, query: string): boolean {
  const q = query.trim().toLowerCase()
  return !q || option.path.toLowerCase().includes(q) || option.title.toLowerCase().includes(q)
}

function Trigger(props: { label: string; open: boolean; onToggle: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={props.onToggle}
      aria-haspopup="listbox"
      aria-expanded={props.open}
      aria-label="Page to enhance"
      className="flex h-full w-full min-w-0 cursor-pointer items-center gap-2 pr-3 pl-3 text-left text-[13px] text-[var(--cat-ink)] outline-none"
    >
      <Globe size={14} className="shrink-0 text-[var(--cat-ink-3)]" />
      <span className="min-w-0 flex-1 truncate">{props.label}</span>
      <span className="inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-md bg-[var(--cat-hover)] px-2 text-[11.5px] text-[var(--cat-ink-2)]">
        <span className="size-1.5 rounded-full bg-[#1e8a5c]" aria-hidden />
        Live
      </span>
      <ChevronDown
        size={14}
        className={`shrink-0 text-[var(--cat-ink-3)] transition-transform ${props.open ? 'rotate-180' : ''}`}
      />
    </button>
  )
}

function OptionRow(props: {
  option: PageOption
  selected: boolean
  onPick: (url: string) => void
}): JSX.Element {
  const { option, selected } = props
  return (
    <li role="option" aria-selected={selected}>
      <button
        type="button"
        onClick={() => props.onPick(option.url)}
        className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left hover:bg-[var(--cat-hover)] ${selected ? 'bg-[var(--cat-hover)]' : ''}`}
      >
        <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--cat-ink)]">
          {option.path || '/'}
          {option.title ? <span className="text-[var(--cat-ink-3)]"> · {option.title}</span> : null}
        </span>
        {option.score !== null ? (
          <span className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)]">{option.score}/100</span>
        ) : null}
        {selected ? <Check size={14} className="shrink-0 text-[#e04a3d]" /> : null}
      </button>
    </li>
  )
}

function SearchBox(props: {
  value: string
  onChange: (v: string) => void
  onEnter: () => void
}): JSX.Element {
  return (
    <div className="flex items-center gap-2 border-b border-[var(--cat-control-border)] px-3 py-2">
      <Search size={14} className="shrink-0 text-[var(--cat-ink-3)]" />
      <input
        autoFocus
        value={props.value}
        onChange={e => props.onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') props.onEnter()
        }}
        placeholder="Search pages"
        aria-label="Search pages"
        className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)]"
      />
    </div>
  )
}

interface MenuProps {
  options: PageOption[]
  current: string
  onPick: (url: string) => void
}

function Menu({ options, current, onPick }: MenuProps): JSX.Element {
  const [query, setQuery] = useState('')
  const shown = useMemo(() => options.filter(o => matches(o, query)), [options, query])
  return (
    <div className="absolute top-full right-0 left-0 z-30 mt-1 overflow-hidden rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] shadow-lg">
      {options.length >= SEARCH_FROM ? (
        <SearchBox
          value={query}
          onChange={setQuery}
          onEnter={() => shown[0] && onPick(shown[0].url)}
        />
      ) : null}
      <ul role="listbox" aria-label="Pages" className="max-h-[360px] overflow-y-auto p-1">
        {shown.map(o => (
          <OptionRow key={o.url} option={o} selected={o.url === current} onPick={onPick} />
        ))}
        {shown.length === 0 ? (
          <li className="px-2.5 py-2 text-[12.5px] text-[var(--cat-ink-3)]">
            No page matches that.
          </li>
        ) : null}
      </ul>
    </div>
  )
}

function labelOf(option: PageOption | undefined, url: string): string {
  if (!option) return url || 'Pick a page'
  const name = option.title ? `${option.path || '/'} · ${option.title}` : option.path || '/'
  return option.score === null ? name : `${name} (${option.score}/100)`
}

/**
 * The page to enhance. A themed list rather than a native select: the browser draws a
 * native list in the system theme, which in dark mode is dark text on black.
 */
export function PagePicker({ state }: PagePickerProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismissable(ref, open, close)
  const options = useMemo(() => optionsFor(state), [state])
  const pick = (url: string): void => {
    state.setUrl(url)
    setOpen(false)
  }
  return (
    <div
      ref={ref}
      className="relative flex h-[38px] min-w-[min(100%,240px)] flex-1 items-center rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] focus-within:border-[#e04a3d] focus-within:ring-2 focus-within:ring-[#e04a3d]/15"
    >
      <Trigger
        label={labelOf(
          options.find(o => o.url === state.url),
          state.url,
        )}
        open={open}
        onToggle={() => setOpen(v => !v)}
      />
      {open ? <Menu options={options} current={state.url} onPick={pick} /> : null}
    </div>
  )
}
