'use client'

import type { LucideIcon } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

import { X } from '@/lib/icons'

interface ConnectSheetProps {
  /** "Connect Shopify", "Choose a GA4 property". */
  title: string
  /** One line under the title: what this step is. */
  subtitle: string
  /** The tool's logo, shown on a white tile; left out when it has none. */
  logo?: string
  onClose: () => void
  children: ReactNode
}

type SheetHeaderProps = Omit<ConnectSheetProps, 'children'>

/** The tool's logo, what is being asked, and close. */
function SheetHeader({ title, subtitle, logo, onClose }: SheetHeaderProps): JSX.Element {
  return (
    <header className="flex items-start gap-3 border-b border-[var(--cat-border)] px-5 py-4">
      {logo && (
        <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--cat-border)] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" className="size-6 object-contain" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">{title}</h2>
        <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--cat-ink-2)]">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="grid size-7 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={16} />
      </button>
    </header>
  )
}

/**
 * Where every integration is connected: a panel on the right, over the table it
 * belongs to, with the tool's logo, what is being asked and the ways to do it.
 * One shell for every tool, so connecting always looks and behaves the same.
 */
export function ConnectSheet(props: ConnectSheetProps): JSX.Element {
  const { title, onClose, children } = props
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
        className="cat-agent-enter flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-[var(--cat-border)] bg-[var(--cat-card)] shadow-xl"
      >
        <SheetHeader {...props} />
        <div className="flex flex-col gap-3 px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

interface ConnectOptionProps {
  icon: LucideIcon
  title: string
  description: string
  selected: boolean
  onSelect: () => void
}

/** One way to connect, as a card: what it is and when to pick it. */
export function ConnectOption(props: ConnectOptionProps): JSX.Element {
  const { icon: Icon, title, description, selected, onSelect } = props
  const edge = selected
    ? 'border-[var(--cat-ink)]'
    : 'border-[var(--cat-border)] hover:border-[var(--cat-ink-3)]'
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none ${edge}`}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--cat-hover)] text-[var(--cat-ink-2)]">
        <Icon size={16} strokeWidth={2} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[13.5px] font-medium text-[var(--cat-ink)]">{title}</span>
        <span className="block text-[12.5px] leading-snug text-[var(--cat-ink-2)]">
          {description}
        </span>
      </span>
    </button>
  )
}

interface ConnectStepsProps {
  steps: string[]
}

/** What will happen, in order, before the owner starts. */
export function ConnectSteps({ steps }: ConnectStepsProps): JSX.Element {
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li key={step} className="flex items-start gap-2.5 text-[13px] text-[var(--cat-ink-2)]">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[var(--cat-hover)] text-[11px] font-semibold text-[var(--cat-ink)]">
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  )
}
