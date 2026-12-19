'use client'

import type { PageSection, SectionEdit } from '@/lib/api/content-sections'
import { Check, X } from '@/lib/icons'

import {
  changeKinds,
  finalText,
  isEdited,
  statusOf,
  STATUS_LABEL,
  whereInSection,
  type EditStatus,
} from './edit-choices'
import { SegmentText } from './SegmentText'
import type { EditChoices } from './useEditChoices'

interface EditRowProps {
  section: PageSection
  edit: SectionEdit
  choices: EditChoices
  /** "Edit copy" turns every rewrite into a text box. */
  editing: boolean
  /** An earlier scan: shown, not decided on. */
  readOnly: boolean
}

const SMALL =
  'inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50'

const STATUS_TONE: Record<EditStatus, string> = {
  waiting: 'text-[#92400e] dark:text-[#fbbf24]',
  accepted: 'text-[#17704a] dark:text-[#6ee7b7]',
  skipped: 'text-[var(--cat-ink-3)]',
  applied: 'text-[#17704a] dark:text-[#6ee7b7]',
}

function choiceClass(on: boolean, tone: 'accept' | 'skip'): string {
  if (!on) {
    return `${SMALL} border-[var(--cat-control-border)] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]`
  }
  return tone === 'accept'
    ? `${SMALL} border-[#1e8a5c] bg-[#1e8a5c]/10 text-[#17704a] dark:text-[#6ee7b7]`
    : `${SMALL} border-[var(--cat-ink-3)] bg-[var(--cat-hover)] text-[var(--cat-ink)]`
}

function Proposed({
  edit,
  choices,
  editing,
}: Pick<EditRowProps, 'edit' | 'choices' | 'editing'>): JSX.Element {
  const choice = choices.lookup(edit)
  const text = finalText(edit, choice)
  if (editing) {
    return (
      <textarea
        aria-label="New copy"
        value={choice.text ?? edit.proposed}
        onChange={e => choices.setText(edit, e.target.value)}
        rows={Math.min(6, Math.max(2, Math.ceil(text.length / 70)))}
        className="w-full resize-y rounded-md border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-2.5 py-1.5 text-[13px] leading-relaxed text-[var(--cat-ink)] outline-none focus:border-[#e04a3d] focus:ring-2 focus:ring-[#e04a3d]/20"
      />
    )
  }
  if (isEdited(edit, choice) || edit.segments.length === 0) return <>{text}</>
  return <SegmentText segments={edit.segments} />
}

function Choice({
  edit,
  choices,
  disabled,
}: {
  edit: SectionEdit
  choices: EditChoices
  disabled: boolean
}): JSX.Element {
  const status = statusOf(choices.lookup(edit))
  return (
    <div className="flex shrink-0 gap-1.5" role="group" aria-label="Keep this change?">
      <button
        type="button"
        disabled={disabled}
        aria-pressed={status === 'accepted'}
        onClick={() => choices.decide(edit, 'accept')}
        className={choiceClass(status === 'accepted', 'accept')}
      >
        <Check size={12} /> Accept
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={status === 'skipped'}
        onClick={() => choices.decide(edit, 'skip')}
        className={choiceClass(status === 'skipped', 'skip')}
      >
        <X size={12} /> Skip
      </button>
    </div>
  )
}

interface RowHeaderProps {
  section: PageSection
  edit: SectionEdit
  /** Null on an earlier scan, where there are no decisions. */
  status: EditStatus | null
}

function RowHeader({ section, edit, status }: RowHeaderProps): JSX.Element {
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="text-[13px] font-semibold text-[var(--cat-ink)]">
        {whereInSection(section, edit)}
      </span>
      {status && (
        <span className={`text-[11.5px] font-medium ${STATUS_TONE[status]}`}>
          {STATUS_LABEL[status]}
        </span>
      )}
    </span>
  )
}

/** One change: where it is, what the page says now, the new copy, what it adds, Accept / Skip. */
export function EditRow({ section, edit, choices, editing, readOnly }: EditRowProps): JSX.Element {
  const choice = choices.lookup(edit)
  const status = statusOf(choice)
  const dim = status === 'skipped'
  return (
    <div className="flex flex-col gap-2 py-3.5">
      <RowHeader section={section} edit={edit} status={readOnly ? null : status} />
      <div className="flex items-start gap-3">
        <div
          className={`flex min-w-0 flex-1 flex-col gap-1.5 text-[13px] leading-relaxed ${dim ? 'opacity-50' : ''}`}
        >
          <p className="flex gap-2 text-[#b5382d] line-through decoration-[#b5382d]/60 dark:text-[#f19a90]">
            <span aria-hidden>−</span>
            <span>{edit.current}</span>
          </p>
          <div className="flex gap-2 text-[var(--cat-ink)]">
            <span aria-hidden className="text-[#1e8a5c]">
              +
            </span>
            <div className="min-w-0 flex-1">
              <Proposed
                edit={edit}
                choices={choices}
                editing={editing && !dim && status !== 'applied'}
              />
            </div>
          </div>
          <p className="pl-4 text-[11.5px] text-[var(--cat-ink-3)]">
            {changeKinds(edit, choice).join(' · ')}
          </p>
        </div>
        {!readOnly && <Choice edit={edit} choices={choices} disabled={status === 'applied'} />}
      </div>
    </div>
  )
}
