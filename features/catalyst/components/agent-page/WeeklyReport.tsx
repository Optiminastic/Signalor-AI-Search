'use client'

import { useState } from 'react'

import { AgentRichText } from '@/features/catalyst/components/agent-page/AgentRichText'
import { useWeeklyReports } from '@/hooks/useWeeklyReports'
import type { WeeklyReports } from '@/lib/api/agent-mode-weekly-reports'

const CURRENT = 'current'

interface ReportEntry {
  key: string
  label: string
  content: string
}

function formatDay(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(
    new Date(iso),
  )
}

/** "This week so far" first, then the saved weekly reports (latest first). */
function toEntries(data: WeeklyReports): ReportEntry[] {
  return [
    { key: CURRENT, label: 'This week so far', content: data.current.content },
    ...data.reports.map(r => ({
      key: r.weekOf,
      label: `Week of ${formatDay(r.weekOf)}`,
      content: r.content,
    })),
  ]
}

interface WeekPickerProps {
  entries: ReportEntry[]
  selected: string
  onSelect: (key: string) => void
}

function WeekPicker({ entries, selected, onSelect }: WeekPickerProps): JSX.Element {
  return (
    <div className="mb-4 flex flex-wrap gap-1.5">
      {entries.map(entry => (
        <button
          key={entry.key}
          type="button"
          onClick={() => onSelect(entry.key)}
          className={`rounded-md px-2.5 py-1 text-[12px] ${entry.key === selected ? 'bg-[var(--cat-hover)] font-medium text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'}`}
        >
          {entry.label}
        </button>
      ))}
    </div>
  )
}

interface WeeklyReportProps {
  orgSlug: string
  /** The week to open first (from an email link); the latest saved week when empty. */
  initialKey: string
}

/** The brand's weekly report: this week so far, then each saved week, latest first. */
export function WeeklyReport({ orgSlug, initialKey }: WeeklyReportProps): JSX.Element {
  const { data, isLoading, loadError } = useWeeklyReports(orgSlug, true)
  const [picked, setPicked] = useState<string | null>(null)
  if (isLoading)
    return <p className="text-[13px] text-[var(--cat-ink-3)]">Loading your weekly report…</p>
  if (loadError || !data) return <p className="text-[13px] text-[var(--cat-ink-3)]">{loadError}</p>
  const entries = toEntries(data)
  const wanted = picked ?? initialKey
  const shown = entries.find(e => e.key === wanted) ?? entries[1] ?? entries[0]
  return (
    <>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <span className="text-[11px] text-[var(--cat-ink-3)]">
          Next report {formatDay(data.nextReportOn)} · also emailed to you
        </span>
      </div>
      <WeekPicker entries={entries} selected={shown.key} onSelect={setPicked} />
      <AgentRichText text={shown.content} />
    </>
  )
}
