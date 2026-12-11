'use client'

import { HOME_MEDIA } from '@/features/site/components/home/home-media'
import { useHomeMotion } from '@/features/site/components/home/home-motion'
import { LoopVideo } from '@/features/site/components/home/LoopVideo'
import { MotionToggle } from '@/features/site/components/home/MotionToggle'
import { cn } from '@/lib/utils'

const WORDS: readonly string[] = ['Get cited', 'Get named', 'Get recommended', 'Get chosen']

/** A pill-shaped window between words; filled with the letters' colour, so the clip shows through it too. */
function Pill(): JSX.Element {
  return (
    <span className="inline-block h-[0.72em] w-[1.5em] shrink-0 rounded-full bg-black dark:bg-white" />
  )
}

function Run(): JSX.Element {
  return (
    <span className="flex shrink-0 items-center gap-[0.4em] pr-[0.4em]">
      {WORDS.map(word => (
        <span key={word} className="flex items-center gap-[0.4em]">
          {word}
          <Pill />
        </span>
      ))}
    </span>
  )
}

/**
 * Big words sliding sideways, with the daisy clip playing inside the letters
 * and pills only (the same blend trick as the footer wordmark: page-colour layer,
 * letters cut out with `lighten` on white and `darken` on dark). The clip stays
 * still while the words move across it. It stops with the pause button and
 * never moves under prefers-reduced-motion (DESIGN.md 0.5).
 */
export function CitedBand(): JSX.Element {
  const { paused } = useHomeMotion()
  return (
    <section aria-label="Get cited in AI answers" className="relative isolate overflow-hidden">
      <p className="sr-only">Get cited, get named, get recommended and get chosen in AI answers.</p>
      <LoopVideo media={HOME_MEDIA.band} className="object-[50%_85%] dark:contrast-[0.9]" />
      <div
        aria-hidden
        className="relative bg-[var(--home-canvas)] pt-10 pb-16 mix-blend-lighten sm:pt-14 sm:pb-20 dark:mix-blend-darken"
      >
        <div
          className={cn(
            'home-marquee flex w-max text-[clamp(3rem,9vw,7.5rem)] leading-none font-black tracking-tight whitespace-nowrap text-black dark:text-white',
            paused && '[animation-play-state:paused]',
          )}
        >
          <Run />
          <Run />
        </div>
      </div>
      <MotionToggle />
    </section>
  )
}
