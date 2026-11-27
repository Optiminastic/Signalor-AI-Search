'use client'

import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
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

const FIELD =
  'h-9 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d] focus:outline-none'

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
      <select value={value} onChange={e => onChange(e.target.value as T)} className={FIELD}>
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

function Fields({ form }: { form: AddForm }): JSX.Element {
  return (
    <div className="mt-4 flex flex-col gap-3">
      <Field label="Deliverable Title">
        <input
          autoFocus
          value={form.title}
          maxLength={TITLE_MAX}
          onChange={e => form.setTitle(e.target.value)}
          placeholder="e.g. Product page FAQPage JSON-LD"
          className={FIELD}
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
    </div>
  )
}

function DialogHeader({ onClose }: { onClose: () => void }): JSX.Element {
  return (
    <div className="flex items-start justify-between">
      <h2 id="add-deliverable-title" className="text-[16px] font-semibold text-[var(--cat-ink)]">
        Add Deliverable
      </h2>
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

/** Add a deliverable to the plan: title, pillar and owner; it starts as Ready to Share. */
export function AddDeliverableDialog(props: AddDeliverableDialogProps): JSX.Element {
  useEscapeKey(props.onClose)
  const form = useAddForm(props)
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      onClick={props.onClose}
      role="presentation"
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-deliverable-title"
        onClick={e => e.stopPropagation()}
        onSubmit={form.submit}
        className="w-full max-w-md rounded-2xl border border-[var(--cat-border-soft)] bg-[var(--cat-card)] p-5 shadow-xl"
      >
        <DialogHeader onClose={props.onClose} />
        <Fields form={form} />
        {form.error && (
          <p role="alert" className="mt-3 text-[12px] text-[#c13b2f] dark:text-[#f87171]">
            {form.error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={props.onClose} className={PLAN_OUTLINE_BUTTON}>
            Cancel
          </button>
          <PrimaryButton type="submit">Add to Plan</PrimaryButton>
        </div>
      </form>
    </div>
  )
}
