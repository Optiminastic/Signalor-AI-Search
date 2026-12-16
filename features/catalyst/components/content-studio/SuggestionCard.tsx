'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { studioErrorMessage } from '@/hooks/useContentStudio'
import { useApplySuggestion } from '@/hooks/usePageEnhancer'
import type { PageEdit, Suggestion } from '@/lib/api/page-enhancer'
import { Check, Copy, Pencil } from '@/lib/icons'

import { canApply, TAG_LABEL } from './edit-labels'
import { EditStatusLine } from './EditStatusLine'
import { TEXTAREA } from './settings-patch'

interface SuggestionCardProps {
  slug: string
  enhancementId: number
  suggestion: Suggestion
  edit: PageEdit | undefined
}

const GHOST =
  'inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 text-[13px] font-medium ' +
  'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

interface VersionsProps {
  suggestion: Suggestion
  next: React.ReactNode
}

function Versions({ suggestion, next }: VersionsProps): JSX.Element {
  return (
    <>
      <span className="text-[12px] font-semibold text-[var(--cat-ink-2)]">
        {TAG_LABEL[suggestion.tag] ?? 'Text'}
      </span>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
            Now
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--cat-ink-3)]">
            {suggestion.current}
          </p>
        </div>
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
            Suggested
          </p>
          {next}
        </div>
      </div>
      {suggestion.reason ? (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">{suggestion.reason}</p>
      ) : null}
    </>
  )
}

function CopyButton({ text }: { text: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(text).then(() => setCopied(true))
  }
  return (
    <button type="button" className={GHOST} onClick={copy}>
      {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

interface ApplyBarProps {
  slug: string
  enhancementId: number
  suggestionId: number
  text: string
  editing: boolean
  onToggleEdit: () => void
}

function ApplyBar(props: ApplyBarProps): JSX.Element {
  const apply = useApplySuggestion(props.slug, props.enhancementId)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <PrimaryButton
        icon={Check}
        disabled={apply.isPending || !props.text.trim()}
        onClick={() => apply.mutate({ suggestion_id: props.suggestionId, text: props.text })}
      >
        Apply to page
      </PrimaryButton>
      <button type="button" className={GHOST} onClick={props.onToggleEdit}>
        <Pencil size={14} /> {props.editing ? 'Done' : 'Edit'}
      </button>
      <CopyButton text={props.text} />
      {apply.isError ? (
        <span className="text-[12px] text-[#e04a3d]">{studioErrorMessage(apply.error)}</span>
      ) : null}
    </div>
  )
}

/** One suggested rewrite: before and after, edit, apply to the live page, undo. */
export function SuggestionCard({
  slug,
  enhancementId,
  suggestion,
  edit,
}: SuggestionCardProps): JSX.Element {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(suggestion.proposed)
  const open = canApply(edit)
  const next = editing ? (
    <textarea
      aria-label="Suggested text"
      className={TEXTAREA}
      value={text}
      onChange={e => setText(e.target.value)}
    />
  ) : (
    <p className="text-[13px] leading-relaxed text-[var(--cat-ink)]">{text}</p>
  )
  return (
    <Card className="flex flex-col gap-3 p-4">
      <Versions suggestion={suggestion} next={next} />
      {edit ? <EditStatusLine slug={slug} edit={edit} /> : null}
      {open ? (
        <ApplyBar
          slug={slug}
          enhancementId={enhancementId}
          suggestionId={suggestion.id}
          text={text}
          editing={editing}
          onToggleEdit={() => setEditing(v => !v)}
        />
      ) : null}
    </Card>
  )
}
