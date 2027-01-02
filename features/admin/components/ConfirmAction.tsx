'use client'

import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useId, useRef, type ReactNode } from 'react'

import type { FormState } from '@/features/admin/lib/actions'

type Props = {
  /** Button that opens the dialog, e.g. "Stop". */
  trigger: string
  /** Dialog heading, e.g. "Stop this analysis?". */
  title: string
  /** What will happen, in one or two sentences. */
  consequence: string
  confirmLabel: string
  action: (prev: FormState, form: FormData) => Promise<FormState>
  /** Accessible name of the trigger, e.g. "Stop analysis for Acme". */
  label: string
  /** Extra inputs shown above the reason (they submit with the form). */
  fields?: ReactNode
  /** Runs when the action worked, in place of reloading the page's data. */
  onDone?: () => void
}

/** Two-step action in a modal dialog: a required reason, then confirm.
 *  Nothing is sent until both are given; the server re-checks everything. */
export function ConfirmAction({
  trigger,
  title,
  consequence,
  confirmLabel,
  action,
  label,
  fields,
  onDone,
}: Props): ReactNode {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, submit, pending] = useActionState(action, { error: null })
  const id = useId()
  const router = useRouter()

  useEffect(() => {
    if (!state.ok) return
    dialog.current?.close()
    if (onDone) return onDone()
    // The console's paths are rewritten, so the server's revalidation alone leaves the old rows.
    router.refresh()
  }, [state, router, onDone])

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="btn btn-sm"
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        className="well bg-card m-auto w-[min(440px,calc(100vw-32px))] rounded-[32px] border-0 p-0 text-left backdrop:bg-[#2c2e2a]/40"
      >
        <form action={submit} className="flex flex-col gap-4 p-6">
          <h2 id={`${id}-title`} className="display text-ink text-[24px]">
            {title}
          </h2>
          <p className="text-ink-2 text-[14px] leading-relaxed">{consequence}</p>
          {fields}
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-reason`} className="text-ink text-[13px] font-medium">
              Reason
            </label>
            <input
              id={`${id}-reason`}
              name="reason"
              required
              minLength={3}
              maxLength={500}
              autoFocus={!fields}
              placeholder="Saved in the audit log"
              className="field"
            />
          </div>
          {state.error ? (
            <p role="alert" className="text-danger text-[12px]">
              {state.error}
            </p>
          ) : null}
          <div className="mt-1 flex items-center justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className="btn">
              Cancel
            </button>
            <button type="submit" disabled={pending} className="btn btn-solid">
              {pending ? 'Working…' : confirmLabel}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
