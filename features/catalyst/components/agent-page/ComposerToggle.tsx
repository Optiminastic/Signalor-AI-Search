import type { LucideIcon } from '@/lib/icons'

interface ComposerToggleProps {
  label: string
  icon: LucideIcon
  on: boolean
  onChange: (on: boolean) => void
  /** What switching it on does, for the tooltip. */
  hint: string
}

/** A pill under the message box that switches an option on for the next message. */
export function ComposerToggle({
  label,
  icon: Icon,
  on,
  onChange,
  hint,
}: ComposerToggleProps): JSX.Element {
  return (
    <button
      type="button"
      aria-pressed={on}
      title={hint}
      onClick={() => onChange(!on)}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none ${
        on
          ? 'bg-[var(--cat-hover)] font-medium text-[var(--cat-ink)]'
          : 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'
      }`}
    >
      <Icon size={15} strokeWidth={1.7} aria-hidden />
      {label}
    </button>
  )
}
