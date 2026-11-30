import { useId } from 'react'

import { Info } from '@/lib/icons'

/** Where the bubble sits: centred under the icon, or opening leftwards from it. */
const ALIGN = {
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
} as const

interface InfoTipProps {
  text: string
  /**
   * 'end' for icons near a card's right edge: a centred bubble would hang past the
   * card and, even while hidden, give the page a sideways scrollbar.
   */
  align?: keyof typeof ALIGN
}

/** A small "i" that explains a number on hover or keyboard focus. */
export function InfoTip({ text, align = 'center' }: InfoTipProps): JSX.Element {
  const id = useId()
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-describedby={id}
        aria-label="What this means"
        className="inline-flex text-[var(--cat-ink-3)] transition-colors hover:text-[var(--cat-ink-2)] focus-visible:text-[var(--cat-ink)] focus-visible:outline-none"
      >
        <Info size={13} strokeWidth={2} />
      </button>
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none invisible absolute top-full z-20 mt-2 w-56 ${ALIGN[align]} rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-2.5 py-2 text-left text-[11.5px] leading-snug font-normal text-[var(--cat-ink-2)] opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100`}
      >
        {text}
      </span>
    </span>
  )
}
