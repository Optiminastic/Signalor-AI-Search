'use client'

import { useMutation, type UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

import { useActiveProject } from '@/hooks/useActiveProject'
import { draftErrorMessage } from '@/hooks/useContentDrafts'
import type { ContentOptimisation } from '@/hooks/useContentOptimisation'
import { enhancePage, type EnhanceResult, type EnhanceSuggestion } from '@/lib/api/content-drafts'
import { AlertTriangle, Check, Copy, Loader2, Sparkles, X } from '@/lib/icons'

const OUTLINE =
  'inline-flex h-7 items-center gap-1 rounded-md border border-[var(--cat-border)] px-2 text-[11px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-50'
const PRIMARY =
  'shadow-nav-selected inline-flex h-7 items-center gap-1 rounded-md bg-linear-to-b from-[#e04a3d] to-[#c53f34] px-2.5 text-[11px] font-medium text-white disabled:opacity-50'

const TAG_LABEL: Record<string, string> = {
  h1: 'Main heading',
  h2: 'Heading',
  h3: 'Subheading',
  p: 'Paragraph',
  li: 'List item',
}

function CheckNote({ result }: { result: EnhanceResult }): JSX.Element | null {
  if (result.suggestions.length === 0) return null
  if (result.check_passed) {
    return (
      <p className="flex items-center gap-1.5 rounded-md bg-[rgba(47,190,126,0.1)] px-2.5 py-1.5 text-[11px] text-[#1e8a5c]">
        <Check size={12} />
        Fact-checked against your Brand Profile and site.
      </p>
    )
  }
  return (
    <div className="rounded-md bg-[rgba(224,160,40,0.12)] px-2.5 py-1.5 text-[11px] text-[#8a5a00]">
      <p className="flex items-center gap-1.5 font-medium">
        <AlertTriangle size={12} />
        Check these claims before applying:
      </p>
      <ul className="mt-1 list-disc pl-4">
        {result.check_issues.map(issue => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  )
}

interface CardProps {
  s: EnhanceSuggestion
  co: ContentOptimisation
  applied: boolean
  onApplied: () => void
  onDismiss: () => void
}

function SuggestionActions({ s, co, applied, onApplied, onDismiss }: CardProps): JSX.Element {
  const [busy, setBusy] = useState(false)
  const apply = async (): Promise<void> => {
    setBusy(true)
    if (await co.applyText(s.current, s.proposed)) onApplied()
    setBusy(false)
  }
  const copy = (): void => {
    void navigator.clipboard.writeText(s.proposed).then(
      () => toast.success('Copied'),
      () => toast.error('Could not copy. Select the text and copy it instead.'),
    )
  }
  if (applied) {
    return <span className="text-[11px] font-medium text-[#1e8a5c]">✓ Sent: {co.applyLabel}</span>
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => void apply()}
        disabled={busy || co.applying || co.applyMode === 'none'}
        title={co.applyDisabledHint}
        className={PRIMARY}
      >
        {busy ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
        {co.applyLabel}
      </button>
      <button type="button" onClick={copy} className={OUTLINE}>
        <Copy size={11} />
        Copy
      </button>
      <button type="button" onClick={onDismiss} className={OUTLINE}>
        Dismiss
      </button>
    </div>
  )
}

function SuggestionCard(props: CardProps): JSX.Element {
  const { s } = props
  return (
    <li className="flex flex-col gap-1.5 border-b border-[var(--cat-border-soft)] px-3 py-3">
      <span className="text-[10px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
        {TAG_LABEL[s.tag] ?? s.tag}
      </span>
      <p className="text-[12px] text-[var(--cat-ink-3)] line-through decoration-[var(--cat-border)]">
        {s.current}
      </p>
      <p className="text-[13px] text-[var(--cat-ink)]">{s.proposed}</p>
      {s.reason && <p className="text-[11px] text-[var(--cat-ink-3)] italic">{s.reason}</p>}
      <SuggestionActions {...props} />
    </li>
  )
}

function useEnhance(slug: string, url: string): UseMutationResult<EnhanceResult, Error, void> {
  const { email } = useActiveProject()
  return useMutation({ mutationFn: () => enhancePage(slug, email as string, url) })
}

function SuggestionList({
  result,
  co,
}: {
  result: EnhanceResult
  co: ContentOptimisation
}): JSX.Element {
  const [hidden, setHidden] = useState<Set<number>>(new Set())
  const [applied, setApplied] = useState<Set<number>>(new Set())
  const visible = result.suggestions.filter(s => !hidden.has(s.id))
  if (result.suggestions.length === 0) {
    return (
      <p className="px-3 py-4 text-[12px] text-[var(--cat-ink-3)]">
        This page’s copy already reads well. No changes suggested.
      </p>
    )
  }
  return (
    <ul>
      {visible.map(s => (
        <SuggestionCard
          key={s.id}
          s={s}
          co={co}
          applied={applied.has(s.id)}
          onApplied={() => setApplied(prev => new Set(prev).add(s.id))}
          onDismiss={() => setHidden(prev => new Set(prev).add(s.id))}
        />
      ))}
    </ul>
  )
}

interface EnhancerRailProps {
  co: ContentOptimisation
  slug: string
  onClose: () => void
}

function RailHeader({ onClose }: { onClose: () => void }): JSX.Element {
  return (
    <div className="flex items-center justify-between border-b border-[var(--cat-border)] px-3 py-2">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--cat-ink)]">
        <Sparkles size={13} />
        Page Enhancer
      </p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="rounded-md p-1 text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)]"
      >
        <X size={14} />
      </button>
    </div>
  )
}

function buttonLabel(pending: boolean, hasResult: boolean): string {
  if (pending) return 'Reading the page…'
  return hasResult ? 'Suggest again' : 'Suggest improvements'
}

function Intro({
  co,
  enhance,
}: {
  co: ContentOptimisation
  enhance: UseMutationResult<EnhanceResult, Error, void>
}): JSX.Element {
  return (
    <div className="flex flex-col gap-2 border-b border-[var(--cat-border-soft)] px-3 py-3">
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        The agent reads this page and suggests rewrites that answer what buyers ask AI engines,
        using only facts from your Brand Profile and site.
      </p>
      <button
        type="button"
        onClick={() => enhance.mutate()}
        disabled={!co.url || enhance.isPending}
        className={`${PRIMARY} h-8 self-start text-[12px]`}
      >
        {enhance.isPending ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <Sparkles size={13} />
        )}
        {buttonLabel(enhance.isPending, Boolean(enhance.data))}
      </button>
      {enhance.isError && (
        <p role="alert" className="text-[12px] text-[#c53f34]">
          {draftErrorMessage(enhance.error, 'Could not get suggestions. Please try again.')}
        </p>
      )}
      {enhance.data && <CheckNote result={enhance.data} />}
    </div>
  )
}

/** Page Enhancer: whole-page copy suggestions from the content agent, applied one by one. */
export function EnhancerRail({ co, slug, onClose }: EnhancerRailProps): JSX.Element {
  const enhance = useEnhance(slug, co.url)
  return (
    <div className="flex w-[380px] min-w-[320px] shrink-0 flex-col overflow-y-auto bg-[var(--cat-card)]">
      <RailHeader onClose={onClose} />
      <Intro co={co} enhance={enhance} />
      {enhance.data && <SuggestionList key={enhance.submittedAt} result={enhance.data} co={co} />}
    </div>
  )
}
