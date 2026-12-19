'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Loader2 } from '@/lib/icons'

interface DialogFooterProps {
  label: string
  busy: boolean
  error: string
  disabled?: boolean
  onCancel: () => void
  onSubmit: () => void
}

/** Error line, Cancel and the main action, pinned under a dialog's form. */
export function DialogFooter(props: DialogFooterProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--cat-border)] px-5 py-3">
      {props.error ? (
        <p role="alert" className="mr-auto text-[13px] text-[#e04a3d]">
          {props.error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={props.onCancel}
        className="h-[34px] cursor-pointer rounded-md px-3 text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]"
      >
        Cancel
      </button>
      <PrimaryButton
        icon={props.busy ? Loader2 : undefined}
        disabled={props.busy || props.disabled}
        onClick={props.onSubmit}
      >
        {props.label}
      </PrimaryButton>
    </div>
  )
}
