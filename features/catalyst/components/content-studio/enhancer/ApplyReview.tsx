'use client'

import { useState } from 'react'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { GitPullRequest, Globe, Link2 } from '@/lib/icons'

import { DialogFooter } from '../DialogFooter'

import type { PlannedChange } from './edit-choices'
import type { SectionApply } from './SectionCard'

interface ApplyReviewProps {
  changes: PlannedChange[]
  /** The page these changes go on, as shown to the owner. */
  page: string
  applier: SectionApply
  onClose: () => void
  /** Keys of the changes that went through, in order, even if a later one failed. */
  onApplied: (keys: string[]) => void
}

interface RunState {
  busy: boolean
  done: number
  error: string
}

function ChangeItem({
  change,
  position,
}: {
  change: PlannedChange
  position: number
}): JSX.Element {
  return (
    <li className="flex flex-col gap-1.5 py-3">
      <span className="text-[12px] font-semibold text-[var(--cat-ink)]">
        {position}. {change.where}
      </span>
      <p className="text-[12.5px] text-[#b5382d] line-through decoration-[#b5382d]/60 dark:text-[#f19a90]">
        {change.current}
      </p>
      <p className="text-[12.5px] text-[var(--cat-ink)]">{change.next}</p>
      <span className="flex flex-wrap gap-1.5">
        {change.kinds.map(kind => (
          <span
            key={kind}
            className="rounded-md bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] text-[var(--cat-ink-2)]"
          >
            {kind}
          </span>
        ))}
      </span>
    </li>
  )
}

function linkRisk(mode: SectionApply['mode']): string {
  if (mode === 'github') {
    return 'Links are not added through a pull request: the linked words go in as plain text. Add the links in your code if you want them.'
  }
  return 'Links are added only where the text sits in the page body (WordPress post or Shopify page content). Text that lives in Shopify theme sections, like most homepage blocks, gets the new words without the link. Check the live page after applying.'
}

/** Shown when a change carries a link: where links can and can't be inserted. */
function LinkRisk({ mode }: { mode: SectionApply['mode'] }): JSX.Element {
  return (
    <div className="flex gap-2.5 rounded-lg border border-[#f0c36d]/60 bg-[#fdf6e3] px-3 py-2.5 text-[12.5px] text-[#7a5a12] dark:border-[#a07a2c]/50 dark:bg-[#2a2314] dark:text-[#e8cf8f]">
      <Link2 size={15} className="mt-0.5 shrink-0" />
      <p>
        <span className="font-semibold">About links: </span>
        {linkRisk(mode)}
      </p>
    </div>
  )
}

function Route({ applier, page }: Pick<ApplyReviewProps, 'applier' | 'page'>): JSX.Element {
  const Icon = applier.mode === 'github' ? GitPullRequest : Globe
  return (
    <div className="flex gap-2.5 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-hover)] px-3 py-2.5 text-[12.5px] text-[var(--cat-ink-2)]">
      <Icon size={15} className="mt-0.5 shrink-0 text-[var(--cat-ink-3)]" />
      <p>
        <span className="font-semibold text-[var(--cat-ink)]">Where: </span>
        {page}. <span className="font-semibold text-[var(--cat-ink)]">How: </span>
        {applier.route} Only the text below changes; layout, images and styles stay as they are.
      </p>
    </div>
  )
}

function useRun({ changes, applier, onApplied }: ApplyReviewProps): {
  run: RunState
  start: () => void
} {
  const [run, setRun] = useState<RunState>({ busy: false, done: 0, error: '' })
  const start = async (): Promise<void> => {
    setRun({ busy: true, done: 0, error: '' })
    const applied: string[] = []
    for (const change of changes) {
      if (!(await applier.applyOne(change.current, change.next, change.links))) break
      applied.push(change.key)
      setRun(r => ({ ...r, done: applied.length }))
    }
    onApplied(applied)
    const failed = applied.length < changes.length
    setRun({
      busy: false,
      done: applied.length,
      error: failed
        ? `Stopped after ${applied.length} of ${changes.length}: the next change didn't go through.`
        : '',
    })
  }
  return { run, start: () => void start() }
}

function submitLabel(props: ApplyReviewProps, run: RunState): string {
  const n = props.changes.length
  if (run.busy) return `Applying ${run.done + 1} of ${n}…`
  if (props.applier.mode === 'github') return `Open pull request (${n})`
  return `Apply ${n} ${n === 1 ? 'change' : 'changes'}`
}

/** Before anything goes on the site: every accepted change, where it lands and how. */
export function ApplyReview(props: ApplyReviewProps): JSX.Element {
  const { changes, page, applier, onClose } = props
  const { run, start } = useRun(props)
  const header = (
    <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">Review before applying</h2>
  )
  return (
    <CenterDialog
      label="Review changes before applying"
      header={header}
      onClose={run.busy ? () => undefined : onClose}
    >
      <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto px-5 pb-4">
        <Route applier={applier} page={page} />
        {changes.some(c => c.links.length > 0) && <LinkRisk mode={applier.mode} />}
        <ol className="divide-y divide-[var(--cat-border-soft)]">
          {changes.map((c, i) => (
            <ChangeItem key={c.key} change={c} position={i + 1} />
          ))}
        </ol>
      </div>
      <DialogFooter
        label={submitLabel(props, run)}
        busy={run.busy}
        error={run.error}
        disabled={!applier.canApply || changes.length === 0}
        onCancel={onClose}
        onSubmit={start}
      />
    </CenterDialog>
  )
}
