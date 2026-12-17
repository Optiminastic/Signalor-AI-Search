'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { studioErrorMessage, useDecideProposedEdit } from '@/hooks/useContentStudio'
import type { ArticleDetail, ProposedEdit } from '@/lib/api/content-studio'
import { Check, Sparkles } from '@/lib/icons'

import { articleHtml } from './article-html'

interface ProposedEditPanelProps {
  slug: string
  article: ArticleDetail
}

function Change({
  label,
  before,
  after,
}: {
  label: string
  before: string
  after: string
}): JSX.Element | null {
  if (before === after) return null
  return (
    <div className="text-[12.5px]">
      <span className="font-semibold text-[var(--cat-ink)]">{label}: </span>
      <span className="text-[var(--cat-ink-3)] line-through">{before || '(empty)'}</span>
      <span className="text-[var(--cat-ink)]"> → {after}</span>
    </div>
  )
}

function Header({ edit }: { edit: ProposedEdit }): JSX.Element {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--cat-ink)]">
        <Sparkles size={14} className="text-[#e04a3d]" /> The Agent&apos;s edit is ready
      </span>
      {edit.instruction ? (
        <span className="text-[12.5px] text-[var(--cat-ink-2)]">
          You asked: “{edit.instruction}”
        </span>
      ) : null}
      {edit.summary ? (
        <span className="text-[12.5px] text-[var(--cat-ink-2)]">{edit.summary}</span>
      ) : null}
    </div>
  )
}

const UNCHECKED = 'Fact check unavailable'

function issueText(issue: string): string {
  return issue.startsWith(UNCHECKED)
    ? "The fact check couldn't finish for this edit. Check any numbers, ratings or claims yourself, or ask the Agent again."
    : issue
}

function Issues({ issues }: { issues: string[] }): JSX.Element | null {
  if (!issues.length) return null
  const heading = issues.every(i => i.startsWith(UNCHECKED))
    ? 'Not fact checked:'
    : 'Check these before keeping (claims not found in your brand facts):'
  return (
    <div className="text-[12.5px] text-[#b45309]">
      <span className="font-semibold">{heading}</span>
      <ul className="mt-1 list-disc pl-5">
        {issues.map(issue => (
          <li key={issue}>{issueText(issue)}</li>
        ))}
      </ul>
    </div>
  )
}

const GHOST =
  'h-[34px] cursor-pointer rounded-md px-3 text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'

interface ButtonsProps {
  edit: ProposedEdit
  decide: ReturnType<typeof useDecideProposedEdit>
  preview: boolean
  onPreview: () => void
}

function Buttons({ edit, decide, preview, onPreview }: ButtonsProps): JSX.Element {
  const choose = (keep: boolean): void => decide.mutate({ id: edit.id, keep })
  return (
    <div className="flex flex-wrap items-center gap-2">
      <PrimaryButton icon={Check} disabled={decide.isPending} onClick={() => choose(true)}>
        Keep edit
      </PrimaryButton>
      <button
        type="button"
        disabled={decide.isPending}
        onClick={() => choose(false)}
        className={GHOST}
      >
        Discard
      </button>
      <button type="button" onClick={onPreview} className={GHOST}>
        {preview ? 'Hide new version' : 'Preview new version'}
      </button>
      {decide.isError ? (
        <span className="text-[12px] text-[#e04a3d]">{studioErrorMessage(decide.error)}</span>
      ) : null}
    </div>
  )
}

/** Before/after of the Agent's pending edit, kept or discarded here; nothing changes until Keep. */
export function ProposedEditPanel({ slug, article }: ProposedEditPanelProps): JSX.Element | null {
  const [preview, setPreview] = useState(false)
  const decide = useDecideProposedEdit(slug, article.id)
  const edit = article.extras.proposed_edit
  if (!edit) return null
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#e04a3d]/40 bg-[#e04a3d]/5 px-4 py-3.5">
      <Header edit={edit} />
      <Change label="Title" before={article.title} after={edit.title} />
      <Change
        label="Meta description"
        before={article.meta_description}
        after={edit.meta_description}
      />
      <Issues issues={edit.check_issues} />
      {preview ? (
        <div
          className="cat-article max-h-[420px] overflow-y-auto rounded-lg border border-[var(--cat-border)] bg-[var(--cat-surface)] px-4 py-3 text-[14px] leading-[1.7]"
          dangerouslySetInnerHTML={{ __html: articleHtml(edit.markdown) }}
        />
      ) : null}
      <Buttons
        edit={edit}
        decide={decide}
        preview={preview}
        onPreview={() => setPreview(v => !v)}
      />
    </div>
  )
}
