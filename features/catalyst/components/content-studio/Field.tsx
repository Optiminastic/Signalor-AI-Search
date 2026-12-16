import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  hint?: string
  children: ReactNode
}

/** A labelled form row: label, the control, then an optional hint. */
export function Field({ label, hint, children }: FieldProps): JSX.Element {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-semibold text-[var(--cat-ink-2)]">{label}</span>
      {children}
      {hint ? <span className="text-[12px] text-[var(--cat-ink-3)]">{hint}</span> : null}
    </label>
  )
}
