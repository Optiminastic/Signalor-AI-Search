'use client'

import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import { ImportDeliverables } from '@/features/catalyst/components/plan/ImportDeliverables'
import { PLAN_FIELD, PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { newDeliverableSchema, TITLE_MAX } from '@/features/catalyst/plan/plan-details'
import {
  OWNER_LABEL,
  PILLAR_LABEL,
  type Owner,
  type Pillar,
} from '@/features/catalyst/plan/plan-types'
import { X } from '@/lib/icons'
import type { NewDeliverable } from '@/stores/usePlanStore'

type Mode = 'manual' | 'import'

interface AddDeliverableDialogProps {
  onAdd: (input: NewDeliverable) => void
  onClose: () => void
}

function useEscapeKey(onClose: () => void): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
}

function Field({ label, children }: { label: string; children: ReactNode }): JSX.Element {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[12px] font-medium text-[var(--cat-ink)]">{label}</span>
      {children}
    </label>
  )
}

interface SelectFieldProps<T extends string> {
  label: string
  value: T
  labels: Record<T, string>
  onChange: (value: T) => void
}

function SelectField<T extends string>({
  label,
  value,
  labels,
  onChange,
}: SelectFieldProps<T>): JSX.Element {
  return (
    <Field label={label}>
      <select value={value} onChange={e => onChange(e.target.value as T)} className={PLAN_FIELD}>
        {(Object.keys(labels) as T[]).map(key => (
          <option key={key} value={key}>
            {labels[key]}
          </option>
        ))}
      </select>
    </Field>
  )
}

interface AddForm {
  title: string
  setTitle: (v: string) => void
  pillar: Pillar
  setPillar: (v: Pillar) => void
  owner: Owner
  setOwner: (v: Owner) => void
  error: string | null
  submit: (e: FormEvent) => void
}

/** The form's state, validated with safeParse on submit. */
function useAddForm({ onAdd, onClose }: AddDeliverableDialogProps): AddForm {
  const [title, setTitle] = useState('')
  const [pillar, setPillar] = useState<Pillar>('technical')
  const [owner, setOwner] = useState<Owner>('client_dev')
  const [error, setError] = useState<string | null>(null)
  const submit = (e: FormEvent): void => {
    e.preventDefault()
    const parsed = newDeliverableSchema.safeParse({ title, pillar, owner })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the fields')
      return
    }
    onAdd(parsed.data)
    onClose()
  }
  return { title, setTitle, pillar, setPillar, owner, setOwner, error, submit }
}

/** Add one deliverable by hand: title, pillar and owner. */
function ManualForm(props: AddDeliverableDialogProps): JSX.Element {
  const form = useAddForm(props)
  return (
    <form onSubmit={form.submit} className="mt-4 flex flex-col gap-3">
      <Field label="Deliverable Title">
        <input
          autoFocus
          value={form.title}
          maxLength={TITLE_MAX}
          onChange={e => form.setTitle(e.target.value)}
          placeholder="e.g. Product page FAQPage JSON-LD"
          className={PLAN_FIELD}
        />
      </Field>
      <SelectField
        label="Pillar"
        value={form.pillar}
        labels={PILLAR_LABEL}
        onChange={form.setPillar}
      />
      <SelectField
        label="Owner"
        value={form.owner}
        labels={OWNER_LABEL.agency}
        onChange={form.setOwner}
      />
      {form.error && (
        <p role="alert" className="text-[12px] text-[#c13b2f] dark:text-[#f87171]">
          {form.error}
        </p>
      )}
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={props.onClose} className={PLAN_OUTLINE_BUTTON}>
          Cancel
        </button>
        <PrimaryButton type="submit">Add to Plan</PrimaryButton>
      </div>
    </form>
  )
}

const MODES: { value: Mode; label: string }[] = [
  { value: 'manual', label: 'Add manually' },
  { value: 'import', label: 'Import' },
]

function ModeTabs({ mode, onMode }: { mode: Mode; onMode: (m: Mode) => void }): JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="How to add"
      className="mt-3 inline-flex rounded-lg bg-[var(--cat-hover)] p-0.5"
    >
      {MODES.map(m => (
        <button
          key={m.value}
          type="button"
          role="tab"
          aria-selected={mode === m.value}
          onClick={() => onMode(m.value)}
          className={`rounded-md px-3 py-1 text-[12.5px] font-medium transition-colors ${
            mode === m.value
              ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-sm'
              : 'text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

function DialogHeader({
  mode,
  onMode,
  onClose,
}: {
  mode: Mode
  onMode: (m: Mode) => void
  onClose: () => void
}): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 id="add-deliverable-title" className="text-[16px] font-semibold text-[var(--cat-ink)]">
          Add Deliverable
        </h2>
        <ModeTabs mode={mode} onMode={onMode} />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="grid size-7 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={16} />
      </button>
    </div>
  )
}

/** Add deliverables to the plan: one by hand, or many imported from ChatGPT, Claude, Excel or Word. */
export function AddDeliverableDialog(props: AddDeliverableDialogProps): JSX.Element {
  useEscapeKey(props.onClose)
  const [mode, setMode] = useState<Mode>('manual')
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      onClick={props.onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-deliverable-title"
        onClick={e => e.stopPropagation()}
        className={`w-full rounded-2xl border border-[var(--cat-border-soft)] bg-[var(--cat-card)] p-5 shadow-xl ${
          mode === 'import' ? 'max-w-2xl' : 'max-w-md'
        }`}
      >
        <DialogHeader mode={mode} onMode={setMode} onClose={props.onClose} />
        {mode === 'manual' ? (
          <ManualForm {...props} />
        ) : (
          <ImportDeliverables onClose={props.onClose} />
        )}
      </div>
    </div>
  )
}
