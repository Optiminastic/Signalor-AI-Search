import { ArrowDown } from '@/lib/icons'

interface JumpToLatestProps {
  onClick: () => void
}

/** Shown over the foot of the chat while the reader is scrolled up. */
export function JumpToLatest({ onClick }: JumpToLatestProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cat-agent-enter absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[12px] font-medium text-[var(--cat-ink)] shadow-[0_2px_8px_rgba(16,24,40,.08)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
    >
      <ArrowDown size={13} strokeWidth={2.2} aria-hidden />
      Latest
    </button>
  )
}
