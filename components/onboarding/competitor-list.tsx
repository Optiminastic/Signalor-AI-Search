'use client'

import { useEffect, useState } from 'react'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { Plus, Swords, X } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { BrandLogo } from './brand-logo'
import { parseCompetitorRows, serializeCompetitorRows, type CompetitorRow } from './competitor-rows'

const ROW_INPUT_CLASS = cn(ONBOARDING_INPUT_CLASS, 'h-8 px-2.5 text-xs')
const NO_ROW_FOCUSED = -1

interface CompetitorRowEditorProps {
  index: number
  row: CompetitorRow
  disabled: boolean
  autoFocus: boolean
  onEdit: (patch: Partial<CompetitorRow>) => void
  onRemove: () => void
}

function CompetitorRowEditor({
  index,
  row,
  disabled,
  autoFocus,
  onEdit,
  onRemove,
}: CompetitorRowEditorProps): JSX.Element {
  return (
    <li className="flex items-center gap-2">
      <BrandLogo site={row.url} name={row.name} />
      <input
        value={row.name}
        disabled={disabled}
        placeholder="Name"
        aria-label={`Competitor ${index + 1} name`}
        // Focus only a row the owner just added, never on first render.
        autoFocus={autoFocus}
        onChange={e => onEdit({ name: e.target.value })}
        className={cn(ROW_INPUT_CLASS, 'min-w-0 flex-1')}
      />
      <input
        value={row.url}
        disabled={disabled}
        placeholder="website.com"
        aria-label={`Competitor ${index + 1} website`}
        onChange={e => onEdit({ url: e.target.value })}
        className={cn(ROW_INPUT_CLASS, 'min-w-0 flex-1')}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        aria-label={`Remove ${row.name || `competitor ${index + 1}`}`}
        className="flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-200/60 hover:text-neutral-700 disabled:opacity-50"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </li>
  )
}

interface CompetitorListProps {
  /** One "Name, website" line per competitor, the same text the saved profile is built from. */
  value: string
  onChange: (value: string) => void
  disabled: boolean
  /** Shown while competitors for a new market are fetched. */
  loading?: boolean
}

/** Competitors as rows, each with its logo, so the owner can see at a glance who we think they are. */
export function CompetitorList({
  value,
  onChange,
  disabled,
  loading = false,
}: CompetitorListProps): JSX.Element {
  const [rows, setRows] = useState<CompetitorRow[]>(() => parseCompetitorRows(value))
  const [focusIndex, setFocusIndex] = useState(NO_ROW_FOCUSED)

  // The draft arrives after the form first renders; edits made here already match `value`.
  useEffect(() => {
    setRows(current =>
      serializeCompetitorRows(current) === value ? current : parseCompetitorRows(value),
    )
  }, [value])

  const commit = (next: CompetitorRow[]): void => {
    setRows(next)
    onChange(serializeCompetitorRows(next))
  }
  const edit = (index: number, patch: Partial<CompetitorRow>): void =>
    commit(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  const remove = (index: number): void => commit(rows.filter((_, i) => i !== index))
  const add = (): void => {
    setFocusIndex(rows.length)
    commit([...rows, { name: '', url: '' }])
  }

  return (
    <section
      aria-labelledby="profile-competitors"
      className="relative min-h-[220px] rounded-xl border border-neutral-200 bg-neutral-50/70 lg:h-full lg:min-h-0"
    >
      {/* On desktop the card is as tall as the fields beside it; a long list scrolls inside. */}
      <div className="flex flex-col gap-2.5 p-3 lg:absolute lg:inset-0">
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-neutral-400" aria-hidden />
          <h2 id="profile-competitors" className="text-foreground text-xs font-medium">
            Direct competitors
          </h2>
          <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">
            {loading ? 'Finding competitors in this market…' : rows.length}
          </span>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto lg:min-h-0">
          {rows.length === 0 && (
            <li className="rounded-md border border-dashed border-neutral-200 px-3 py-4 text-center text-xs text-neutral-400">
              No competitors found. Add the ones you compete with directly.
            </li>
          )}
          {rows.map((row, index) => (
            <CompetitorRowEditor
              key={index}
              index={index}
              row={row}
              disabled={disabled}
              autoFocus={index === focusIndex}
              onEdit={patch => edit(index, patch)}
              onRemove={() => remove(index)}
            />
          ))}
        </ul>

        <button
          type="button"
          disabled={disabled}
          onClick={add}
          className="flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border border-dashed border-neutral-300 text-xs font-medium text-neutral-500 transition hover:border-neutral-400 hover:bg-white hover:text-neutral-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add competitor
        </button>
      </div>
    </section>
  )
}
