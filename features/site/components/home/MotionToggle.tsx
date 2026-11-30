'use client'

import { useHomeMotion } from '@/features/site/components/home/home-motion'

/** Pauses or plays the background videos. Small, in the panel's corner. */
export function MotionToggle(): JSX.Element {
  const { paused, toggle } = useHomeMotion()
  const label = paused ? 'Play background video' : 'Pause background video'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="absolute right-3 bottom-3 z-10 grid size-8 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-current">
        {paused ? (
          <path d="M4.5 2.8v10.4a.6.6 0 0 0 .9.5l8.4-5.2a.6.6 0 0 0 0-1L5.4 2.3a.6.6 0 0 0-.9.5Z" />
        ) : (
          <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" />
        )}
      </svg>
    </button>
  )
}
