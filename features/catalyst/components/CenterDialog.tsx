'use client'

import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { X } from '@/lib/icons'

export interface CenterDialogProps {
  /** Accessible name for the dialog. */
  label: string
  /** Rendered left of the close button. */
  header: ReactNode
  children: ReactNode
  /** Stays in view at the bottom while the content above it scrolls. */
  footer?: ReactNode
  onClose: () => void
  /** Wider panel for forms with a side tab list. */
  wide?: boolean
  /** Between the default and `wide`, for a picture with two columns under it. */
  medium?: boolean
}

function useDialogKeys(onClose: () => void): void {
  useEffect(() => {
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])
}

function panelWidth({ wide, medium }: CenterDialogProps): string {
  if (wide) return 'max-w-[860px]'
  return medium ? 'max-w-[660px]' : 'max-w-[540px]'
}

function Panel(props: CenterDialogProps): JSX.Element {
  const { label, header, children, footer, onClose } = props
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="cat-scrim fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`cat-rise flex max-h-[calc(100dvh-32px)] w-full ${panelWidth(props)} flex-col overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] shadow-2xl`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="min-w-0 flex-1">{header}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
          >
            <X size={15} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer}
      </div>
    </div>
  )
}

/**
 * A centred pop-up over a blurred backdrop. Closes on Escape or a click outside.
 * Portalled for the same reason as SideSheet: animated ancestors would otherwise
 * become the containing block for `position: fixed`.
 */
export function CenterDialog(props: CenterDialogProps): JSX.Element | null {
  useDialogKeys(props.onClose)
  if (typeof document === 'undefined') return null
  return createPortal(<Panel {...props} />, document.body)
}
