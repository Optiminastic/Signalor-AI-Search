'use client'

import { useState } from 'react'

import type { FacetOption } from '@/lib/api/marketplace'

const SHOWN = 6

interface FilterGroupProps {
  title: string
  options: FacetOption[]
  selected: string[]
  onToggle: (value: string) => void
}

interface ChoiceProps {
  option: FacetOption
  checked: boolean
  onToggle: () => void
}

function Choice({ option, checked, onToggle }: ChoiceProps): JSX.Element {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[13px] text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="size-[15px] shrink-0 cursor-pointer accent-[#e04a3d]"
      />
      <span className="min-w-0 flex-1 break-words">{option.label}</span>
      <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        {option.count.toLocaleString('en-US')}
      </span>
    </label>
  )
}

/** One group of tick boxes with counts. Long groups show the biggest six first. */
export function FilterGroup(props: FilterGroupProps): JSX.Element | null {
  const { title, options, selected, onToggle } = props
  const [all, setAll] = useState(false)
  if (options.length === 0) return null
  const shown = all ? options : options.filter((o, i) => i < SHOWN || selected.includes(o.value))
  return (
    <fieldset className="border-t border-[var(--cat-border)] pt-3.5">
      <legend className="float-left mb-1.5 w-full text-[13px] font-semibold text-[var(--cat-ink)]">
        {title}
      </legend>
      <div className="clear-both">
        {shown.map(o => (
          <Choice
            key={o.value}
            option={o}
            checked={selected.includes(o.value)}
            onToggle={() => onToggle(o.value)}
          />
        ))}
      </div>
      {options.length > SHOWN && (
        <button
          type="button"
          onClick={() => setAll(v => !v)}
          className="text-primary-ink mt-1 text-[12.5px] font-medium hover:underline"
        >
          {all ? 'Show fewer' : `Show all ${options.length}`}
        </button>
      )}
    </fieldset>
  )
}
