'use client'

import Image from 'next/image'

import { useHomeMotion } from '@/features/site/components/home/home-motion'
import { MotionToggle } from '@/features/site/components/home/MotionToggle'
import { cn } from '@/lib/utils'

const WORDS: readonly string[] = ['Get cited', 'Get named', 'Get recommended', 'Get chosen']

function Pill(): JSX.Element {
  return (
    <span className="relative inline-block h-[0.72em] w-[1.5em] shrink-0 overflow-hidden rounded-full align-middle">
      {/* Photo: Dana Katharina on Unsplash (Unsplash License). */}
      <Image src="/home/meadow-pill.jpg" alt="" fill sizes="160px" className="object-cover" />
    </span>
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
 * One line of big words drifting sideways, with small photo pills between them.
 * The only marketing loop besides the hero clip (DESIGN.md 0.5): it stops with
 * the pause button and never moves under prefers-reduced-motion.
 */
export function CitedBand(): JSX.Element {
  const { paused } = useHomeMotion()
  return (
    <section
      aria-label="Get cited in AI answers"
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20"
    >
      <p className="sr-only">Get cited, get named, get recommended and get chosen in AI answers.</p>
      <div
        aria-hidden
        className={cn(
          'home-marquee text-foreground flex w-max text-[clamp(3rem,9vw,7.5rem)] leading-none font-semibold tracking-tight whitespace-nowrap',
          paused && '[animation-play-state:paused]',
        )}
      >
        <Run />
        <Run />
      </div>
      <MotionToggle />
    </section>
  )
}
