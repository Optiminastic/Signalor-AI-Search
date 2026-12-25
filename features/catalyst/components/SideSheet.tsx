'use client'

import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { X } from '@/lib/icons'

export interface SideSheetProps {
  /** Accessible name for the dialog. */
  label: string
  /** Rendered in the pinned header, left of the close button. */
  header: ReactNode
  children: ReactNode
  onClose: () => void
  /**
   * How wide the sheet is. `full` (the default) takes most of the window; `regular`
   * and `wide` are drawers that leave the page behind visible under a lighter scrim;
   * `map` is for a wide diagram and takes nearly all of the window.
   */
  size?: SheetSize
}

export type SheetSize = 'full' | 'regular' | 'wide' | 'map'

const WIDTHS: Record<SheetSize, string> = {
  full: 'w-[min(1280px,94vw)]',
  regular: 'w-full sm:w-[min(760px,94vw)]',
  wide: 'w-full sm:w-[min(1080px,94vw)]',
  map: 'w-full sm:w-[min(1480px,96vw)]',
}
const SCRIMS: Record<SheetSize, string> = {
  full: 'bg-black/40',
  regular: 'bg-black/25',
  wide: 'bg-black/25',
  map: 'bg-black/40',
}

function SheetPanel(props: SideSheetProps): JSX.Element {
  const { label, header, children, onClose, size = 'full' } = props
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={`cat-scrim fixed inset-0 z-50 ${SCRIMS[size]}`}
      onClick={onClose}
    >
      <aside
        className={`cat-sheet absolute inset-y-0 right-0 flex max-w-full flex-col border-l border-[var(--cat-border)] bg-[var(--cat-content)] shadow-[-12px_0_32px_rgba(16,24,40,.10)] transition-[width] duration-200 ease-out motion-reduce:transition-none ${WIDTHS[size]}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--cat-border)] bg-[var(--cat-card)] px-4 py-3">
          <div className="min-w-0 flex-1">{header}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
          >
            <X size={15} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </aside>
    </div>
  )
}

/**
 * Detail panel that slides in from the right edge, over a scrim.
 *
 * Rendered through a portal on purpose: `cat-rise` / `cat-stagger` apply a
 * `transform`, which makes those ancestors the containing block for
 * `position: fixed` children — without the portal the sheet would anchor to the
 * row that opened it and get clipped instead of covering the viewport.
 */
export function SideSheet(props: SideSheetProps): JSX.Element | null {
  const { onClose } = props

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

  // Only ever rendered from a click handler, so this is a pure SSR guard.
  if (typeof document === 'undefined') return null

  return createPortal(<SheetPanel {...props} />, document.body)
}
