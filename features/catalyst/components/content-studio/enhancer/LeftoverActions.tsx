'use client'

import { useState } from 'react'

import type { PageFinding, PageSectionAudit } from '@/lib/api/content-sections'

import { useOwnerFact } from './useOwnerFact'

interface LeftoverActionsProps {
  audit: PageSectionAudit
  findings: PageFinding[]
  onMarkDone: (ids: number[]) => void
}

interface Leftover {
  finding: PageFinding
  missing: string
}

const LINK =
  'shrink-0 cursor-pointer text-[12px] font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'

/** Open actions no section's rewrite fixes, with the facts the agent said it needs. */
export function leftoverActions(audit: PageSectionAudit, findings: PageFinding[]): Leftover[] {
  const fixed = new Set(audit.sections.flatMap(s => (s.edits.length > 0 ? s.fixes : [])))
  const missing = new Map(audit.needs_facts.map(n => [n.action_id, n.missing]))
  return findings
    .filter(f => !fixed.has(f.action_id))
    .map(f => ({ finding: f, missing: missing.get(f.action_id) ?? '' }))
}

function FactForm({ missing }: { missing: string }): JSX.Element {
  const [text, setText] = useState('')
  const fact = useOwnerFact()
  if (fact.saved) {
    return (
      <p className="mt-1.5 text-[12px] text-[#1e8a5c]">
        Saved to your brand facts. Scan the page again to fix this.
      </p>
    )
  }
  return (
    <form
      className="mt-1.5 flex items-center gap-2"
      onSubmit={e => {
        e.preventDefault()
        if (text.trim()) fact.save(text)
      }}
    >
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={missing}
        maxLength={600}
        aria-label="The facts the agent needs"
        className="h-8 min-w-0 flex-1 rounded-md border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-2.5 text-[12px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)]"
      />
      <button
        type="submit"
        disabled={fact.saving || !text.trim()}
        className="h-8 shrink-0 cursor-pointer rounded-md bg-[var(--cat-ink)] px-3 text-[12px] font-medium text-[var(--cat-card)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {fact.saving ? 'Saving…' : 'Add to brand facts'}
      </button>
      {fact.error && <span className="text-[12px] text-[#c53f34]">{fact.error}</span>}
    </form>
  )
}

interface LeftoverRowProps {
  item: Leftover
  onMarkDone: () => void
  linked: boolean
}

function rowNote(missing: string, linked: boolean): string {
  if (!linked) return 'Scan the page again and the agent will fix this in the right section.'
  if (missing) return `The agent won't make these up. Needs: ${missing}.`
  return "This scan didn't fix it. Scan again, or mark it done if you've fixed it."
}

function heading(items: Leftover[], linked: boolean): string {
  if (!linked) return 'Actions on this page · scan again to fix them'
  return items.some(i => i.missing) ? 'Needs your facts' : 'Not fixed by this scan'
}

function LeftoverRow({ item, onMarkDone, linked }: LeftoverRowProps): JSX.Element {
  const { finding, missing } = item
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[var(--cat-ink)]">{finding.title}</span>
        <button type="button" onClick={onMarkDone} className={LINK}>
          Mark done
        </button>
      </div>
      <p className="mt-0.5 text-[12px] text-[var(--cat-ink-2)]">{rowNote(missing, linked)}</p>
      {linked && missing && <FactForm missing={missing} />}
    </li>
  )
}

/** The end of the section list: actions that need the owner's facts. */
export function LeftoverActions({
  audit,
  findings,
  onMarkDone,
}: LeftoverActionsProps): JSX.Element | null {
  const items = leftoverActions(audit, findings)
  if (items.length === 0) return null
  const linked = audit.actions_linked
  return (
    <>
      <li className="bg-[var(--cat-hover)] px-4 py-2 text-[11px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
        {heading(items, linked)}
      </li>
      {items.map(i => (
        <LeftoverRow
          key={i.finding.action_id}
          item={i}
          onMarkDone={() => onMarkDone([i.finding.action_id])}
          linked={linked}
        />
      ))}
    </>
  )
}
