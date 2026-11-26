import { useId } from 'react'

import { Info } from '@/lib/icons'

/** A small "i" that explains a number on hover or keyboard focus. */
export function InfoTip({ text }: { text: string }): JSX.Element {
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
        className="pointer-events-none invisible absolute top-full left-1/2 z-20 mt-2 w-56 -translate-x-1/2 rounded-lg bg-neutral-900 px-2.5 py-2 text-[11.5px] leading-snug text-white opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {text}
      </span>
    </span>
  )
}
