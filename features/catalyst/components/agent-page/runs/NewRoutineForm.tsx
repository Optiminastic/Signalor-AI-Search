'use client'

import { useState, type FormEvent } from 'react'

import { WEEKDAYS } from '@/features/catalyst/agent-runs'
import {
  MUTED_TEXT,
  PANEL,
} from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { PlanSwitch } from '@/features/catalyst/components/plan/PlanSwitch'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import {
  ROUTINE_INSTRUCTION_CHARS,
  ROUTINE_TITLE_CHARS,
  type NewRoutine,
} from '@/lib/api/agent-mode-runs'

interface NewRoutineFormProps {
  saving: boolean
  /** Why the last save was refused, in words safe to show; null when it was not. */
  error: string | null
  onCreate: (routine: NewRoutine, onSaved: () => void) => void
}

const WEEKDAY_OPTIONS = WEEKDAYS.map((label, index) => ({ value: String(index), label }))
const FIELD =
  'w-full rounded-md border border-[var(--cat-border)] bg-transparent px-2.5 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[var(--cat-ink-3)] focus:outline-none'
const BLANK: NewRoutine = { title: '', instruction: '', weekday: 0, canPlan: false }
const MIN_INSTRUCTION = 12

interface FieldsProps {
  draft: NewRoutine
  onChange: (change: Partial<NewRoutine>) => void
}

function Fields({ draft, onChange }: FieldsProps): JSX.Element {
  return (
    <>
      <input
        value={draft.title}
        onChange={event => onChange({ title: event.target.value })}
        maxLength={ROUTINE_TITLE_CHARS}
        placeholder="Name, e.g. Worst prompts this week"
        aria-label="Routine name"
        className={`${FIELD} h-[34px]`}
      />
      <textarea
        value={draft.instruction}
        onChange={event => onChange({ instruction: event.target.value })}
        maxLength={ROUTINE_INSTRUCTION_CHARS}
        rows={3}
        placeholder="What should the agent check each week? e.g. Find the tracked prompts that still leave us out and tell me the three worst, with who is named instead."
        aria-label="What the agent should do"
        className={`${FIELD} resize-y py-2 leading-snug`}
      />
    </>
  )
}

function SaveError({ error }: Pick<NewRoutineFormProps, 'error'>): JSX.Element | null {
  if (!error) return null
  return (
    <p role="alert" className="text-primary-ink text-[12px]">
      {error}
    </p>
  )
}

/**
 * Make a routine in your own words: what to check, and the day. What it may do is
 * not up to the text: it either only reports, or may also add up to 5 tasks.
 */
export function NewRoutineForm({ saving, error, onCreate }: NewRoutineFormProps): JSX.Element {
  const [draft, setDraft] = useState<NewRoutine>(BLANK)
  const change = (part: Partial<NewRoutine>): void => setDraft(now => ({ ...now, ...part }))
  const ready = draft.title.trim() !== '' && draft.instruction.trim().length >= MIN_INSTRUCTION
  const submit = (event: FormEvent): void => {
    event.preventDefault()
    if (ready) onCreate(draft, () => setDraft(BLANK))
  }
  return (
    <form
      onSubmit={submit}
      aria-label="New routine"
      className={`${PANEL} flex flex-col gap-2.5 p-4`}
    >
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Make your own routine</h3>
      <p className={MUTED_TEXT}>
        Tell the agent what to check every week. It writes you a report each time it runs.
      </p>
      <Fields draft={draft} onChange={change} />
      <div className="flex flex-wrap items-center gap-3">
        <ToolbarSelect
          label="Day of the week"
          value={String(draft.weekday)}
          options={WEEKDAY_OPTIONS}
          onChange={value => change({ weekday: Number(value) })}
        />
        <PlanSwitch
          label="May add tasks to my plan"
          on={draft.canPlan}
          onChange={canPlan => change({ canPlan })}
        />
        <PrimaryButton type="submit" disabled={!ready || saving} wrapperClassName="ml-auto">
          {saving ? 'Saving...' : 'Add routine'}
        </PrimaryButton>
      </div>
      <SaveError error={error} />
    </form>
  )
}
