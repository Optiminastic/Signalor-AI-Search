'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { TextLink } from '@/features/site/lib/api/content-optimisation'
import type { PageFinding, PageSection } from '@/lib/api/content-sections'
import { Check, Copy } from '@/lib/icons'

import { addedSummary } from './section-math'
import { SectionContent } from './SectionContent'

export type ApplyMode = 'cms' | 'github' | 'none'

export interface SectionApply {
  canApply: boolean
  label: string
  hint: string | undefined
  /** How changes reach the site: the site plugin, a GitHub pull request, or not at all. */
  mode: ApplyMode
  /** That route in one sentence, shown before anything is applied. */
  route: string
  /** Applies every rewrite in the section; true when all went through. */
  apply: (section: PageSection) => Promise<boolean>
  /** Replaces one block's text on the site; true when it went through. */
  applyOne: (current: string, next: string, links?: TextLink[]) => Promise<boolean>
}

interface SectionCardProps {
  section: PageSection
  applied: boolean
  onApplied: () => void
  applier: SectionApply
  /** Open actions this rewrite fixes; applying it marks them done. */
  fixing: PageFinding[]
  onMarkDone: (ids: number[]) => void
}

type CardActionsProps = Pick<SectionCardProps, 'section' | 'applied' | 'onApplied' | 'applier'>

export function copySection(section: PageSection): void {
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
      {!applier.canApply && applier.hint ? (
        <span className="text-[12px] text-[var(--cat-ink-3)]">{applier.hint}</span>
      ) : null}
      <PrimaryButton
        icon={Check}
        className={applier.canApply ? undefined : 'cursor-not-allowed opacity-50'}
        onClick={() => void run()}
        disabled={busy || !applier.canApply}
        title={applier.hint}
      >
        {busy ? 'Applying…' : applier.label}
      </PrimaryButton>
    </div>
  )
}

export function FixesStrip({
  fixing,
  onMarkDone,
}: Pick<SectionCardProps, 'fixing' | 'onMarkDone'>): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--cat-border-soft)] bg-[#4f46e5]/5 px-4 py-2 text-[12px]">
      <p className="text-[var(--cat-ink-2)]">
        <span className="font-semibold text-[#4f46e5] dark:text-[#a5b4fc]">Fixes:</span>{' '}
        {fixing.map(f => f.title).join(' · ')}
        <span className="text-[var(--cat-ink-3)]">
          {' '}
          Applying marks {fixing.length > 1 ? 'them' : 'it'} done.
        </span>
      </p>
      <button
        type="button"
        onClick={() => onMarkDone(fixing.map(f => f.action_id))}
        title="Already fixed it another way"
        className="shrink-0 cursor-pointer font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
      >
        Mark done
      </button>
    </div>
  )
}

/** Right column: one section's guardrail and its rewrite with the added phrases highlighted. */
export function SectionCard(props: SectionCardProps): JSX.Element {
  const { section, applied, fixing, onMarkDone } = props
  return (
    <article className="overflow-hidden rounded-xl border border-[#e04a3d] bg-[var(--cat-card)] shadow-[0_0_0_1px_#e04a3d]">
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
      {!applied && fixing.length > 0 && <FixesStrip fixing={fixing} onMarkDone={onMarkDone} />}
      <SectionContent section={section} />
      {section.edits.length > 0 && (
        <footer className="flex items-center justify-between gap-2 border-t border-[var(--cat-border-soft)] px-4 py-2.5">
          <span className="text-[12px] text-[var(--cat-ink-3)]">{addedSummary(section)}</span>
          <CardActions {...props} />
        </footer>
      )}
    </article>
  )
}
