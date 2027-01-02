'use client'

import { useState, type ReactNode } from 'react'

import { ChevronDown } from '@/lib/icons'

interface NumberedSectionProps {
  step: number
  title: string
  /** Right-aligned pill, e.g. "13 pages affected". */
  meta?: string
  id?: string
  /** Adds a Hide / Show control for a section someone may not need. */
  collapsible?: boolean
  children: ReactNode
}

function HideToggle({ open, onToggle }: { open: boolean; onToggle: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--cat-ink-2)] transition-colors hover:text-[var(--cat-ink)]"
    >
      {open ? 'Hide' : 'Show'}
      <ChevronDown
        size={14}
        aria-hidden
        className={`transition-transform ${open ? '' : '-rotate-90'}`}
      />
    </button>
  )
}

/**
 * One numbered step of the action page: what we found, then how to fix it.
 * The number says the order to read them in; the card keeps each step apart.
 */
export function NumberedSection({
  step,
  title,
  meta,
  id,
  collapsible = false,
  children,
}: NumberedSectionProps): JSX.Element {
  const [open, setOpen] = useState(true)
  return (
    <section
      id={id}
      className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <div className={`flex items-center justify-between gap-3 ${open ? 'mb-3' : ''}`}>
        <h2 className="flex items-center gap-2.5 text-[14px] font-semibold text-[var(--cat-ink)]">
          <span
            aria-hidden
            className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--cat-ink)] text-[11px] font-bold text-[var(--cat-card)]"
          >
            {step}
          </span>
          {title}
        </h2>
        {meta && (
          <span className="rounded-full bg-[#F6B93B]/15 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#8a6108] dark:text-[#F6B93B]">
            {meta}
          </span>
        )}
        {collapsible && <HideToggle open={open} onToggle={() => setOpen(o => !o)} />}
      </div>
      {open && children}
    </section>
  )
}
