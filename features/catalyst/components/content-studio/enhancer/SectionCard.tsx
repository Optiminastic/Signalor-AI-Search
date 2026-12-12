'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { PageSection } from '@/lib/api/content-sections'
import { Check, Copy } from '@/lib/icons'

import { addedSummary } from './section-math'
import { SegmentText } from './SegmentText'

export interface SectionApply {
  canApply: boolean
  label: string
  hint: string | undefined
  /** Applies every rewrite in the section; true when all went through. */
  apply: (section: PageSection) => Promise<boolean>
}

interface SectionCardProps {
  section: PageSection
  applied: boolean
  selected: boolean
  onSelect: () => void
  onApplied: () => void
  applier: SectionApply
}

type CardActionsProps = Pick<SectionCardProps, 'section' | 'applied' | 'onApplied' | 'applier'>

function copySection(section: PageSection): void {
  const text = section.edits.map(e => e.proposed).join('\n\n')
  void navigator.clipboard.writeText(text).then(
    () => toast.success('Copied'),
    () => toast.error('Could not copy. Select the text and copy it instead.'),
  )
}

function CardActions({ section, applied, onApplied, applier }: CardActionsProps): JSX.Element {
  const [busy, setBusy] = useState(false)
  if (applied) return <span className="text-[12px] font-medium text-[#1e8a5c]">✓ Applied</span>
  const run = async (): Promise<void> => {
    setBusy(true)
    if (await applier.apply(section)) onApplied()
    setBusy(false)
  }
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => copySection(section)}
        className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] px-3 text-[12px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]"
      >
        <Copy size={13} />
        Copy
      </button>
      <PrimaryButton
        icon={Check}
        onClick={() => void run()}
        disabled={busy || !applier.canApply}
        title={applier.hint}
      >
        {busy ? 'Applying…' : applier.label}
      </PrimaryButton>
    </div>
  )
}

function CardBody({ section }: { section: PageSection }): JSX.Element {
  return (
    <div className="flex flex-col gap-2 px-4 py-3 text-[13px] leading-relaxed text-[var(--cat-ink)]">
      {section.edits.length === 0 ? (
        <p className="text-[var(--cat-ink-3)]">
          This section already covers what buyers ask. No change needed.
        </p>
      ) : (
        section.edits.map(e => (
          <p key={e.block}>
            <SegmentText segments={e.segments} />
          </p>
        ))
      )}
    </div>
  )
}

/** Right column: one section's guardrail and its rewrite with the added phrases highlighted. */
export function SectionCard(props: SectionCardProps): JSX.Element {
  const { section, selected, onSelect } = props
  return (
    <article
      onClick={onSelect}
      className={`overflow-hidden rounded-xl border bg-[var(--cat-card)] ${
        selected ? 'border-[#e04a3d] shadow-[0_0_0_1px_#e04a3d]' : 'border-[var(--cat-card-border)]'
      }`}
    >
      <header className="flex items-center justify-between gap-2 border-b border-[var(--cat-border-soft)] px-4 py-2.5">
        <h3 className="text-[13px] font-semibold text-[var(--cat-ink)]">
          {section.code} · {section.heading}
        </h3>
        <span className="shrink-0 rounded bg-[#4f46e5]/10 px-2 py-0.5 text-[11px] font-medium text-[#4f46e5] dark:text-[#a5b4fc]">
          {section.format_label}
        </span>
      </header>
      <p className="border-b border-[var(--cat-border-soft)] bg-[var(--cat-hover)] px-4 py-2 text-[12px] text-[var(--cat-ink-2)]">
        <span className="font-semibold text-[var(--cat-ink)]">Guardrail:</span> {section.guardrail}
      </p>
      <CardBody section={section} />
      {section.edits.length > 0 && (
        <footer className="flex items-center justify-between gap-2 border-t border-[var(--cat-border-soft)] px-4 py-2.5">
          <span className="text-[12px] text-[var(--cat-ink-3)]">{addedSummary(section)}</span>
          <CardActions {...props} />
        </footer>
      )}
    </article>
  )
}
