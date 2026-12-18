'use client'

import { useCallback, useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { X } from '@/lib/icons'

const CLOSE_BUTTON =
  'grid size-8 shrink-0 place-items-center rounded-lg text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:opacity-40'

interface DeleteDialogProps {
  title: string
  description: string
  /** False while a delete is running: Escape, the scrim and the X then do nothing. */
  canClose: boolean
  onClose: () => void
  children: ReactNode
}

/** Escape closes; the page behind stops scrolling while the dialog is open. */
function useDialogKeys(onClose: () => void): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])
}

/** A small centered dialog for an irreversible action, over the dashboard's scrim. */
export function DeleteDialog({
  title,
  description,
  canClose,
  onClose,
  children,
}: DeleteDialogProps): JSX.Element | null {
  const titleId = useId()
  const close = useCallback((): void => {
    if (canClose) onClose()
  }, [canClose, onClose])
  useDialogKeys(close)
  // Only ever rendered from a click, so this is a pure SSR guard.
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="cat-scrim fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      {/* Clicking outside closes it; Escape does the same from the keyboard. */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={close}
        className="absolute inset-0 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="cat-rise relative max-h-[92vh] w-[min(460px,100%)] overflow-y-auto rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-[15px] font-semibold text-[var(--cat-ink)]">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--cat-ink-3)]">{description}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            disabled={!canClose}
            className={CLOSE_BUTTON}
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
