'use client'

import { useState } from 'react'

import type { ReferenceIdea as Idea } from '@/lib/api/content-sections'
import { Check, ChevronDown, Copy } from '@/lib/icons'

const KIND_LABEL: Record<string, string> = {
  faq: 'FAQ',
  table: 'Table',
  specs: 'Specs',
  steps: 'Steps',
  summary: 'Summary',
  section: 'New section',
  schema: 'Schema',
}

function CopyDraft({ text }: { text: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--cat-control-border)] px-2 text-[12px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]"
    >
      {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy draft'}
    </button>
  )
}

function Draft({ idea }: { idea: Idea }): JSX.Element | null {
  const [open, setOpen] = useState(false)
  if (!idea.draft) return null
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="inline-flex w-fit items-center gap-1 text-[12px] font-medium text-[#c53f34] hover:underline"
      >
        <ChevronDown size={12} className={open ? 'rotate-180' : ''} />
        {open ? 'Hide draft' : 'Show draft'}
      </button>
      {open && (
        <>
          <pre className="max-h-64 overflow-auto rounded-md border border-[var(--cat-border-soft)] bg-[var(--cat-hover)] px-3 py-2 font-sans text-[12.5px] leading-relaxed whitespace-pre-wrap text-[var(--cat-ink)]">
            {idea.draft}
          </pre>
          <CopyDraft text={idea.draft} />
        </>
      )}
    </div>
  )
}

/** One suggested addition: what, where, why, which cited pages do it, and its draft. */
export function ReferenceIdea({ idea }: { idea: Idea }): JSX.Element {
  return (
    <li className="flex flex-col gap-1.5 py-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex h-[20px] items-center rounded border border-[var(--cat-border)] px-1.5 text-[11px] text-[var(--cat-ink-2)]">
          {KIND_LABEL[idea.kind] ?? 'Addition'}
        </span>
        <span className="text-[13px] font-semibold text-[var(--cat-ink)]">{idea.title}</span>
      </div>
      {idea.where && <p className="text-[12px] text-[var(--cat-ink-3)]">Where: {idea.where}</p>}
      {idea.why && <p className="text-[12.5px] text-[var(--cat-ink-2)]">{idea.why}</p>}
      <p className="text-[12px] text-[var(--cat-ink-3)]">Seen on: {idea.evidence.join(', ')}</p>
      {idea.missing && (
        <p className="text-[12px] text-[#92400e] dark:text-[#fbbf24]">
          Needs from you: {idea.missing}
        </p>
      )}
      <Draft idea={idea} />
    </li>
  )
}
