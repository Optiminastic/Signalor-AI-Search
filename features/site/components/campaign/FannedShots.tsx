import Image from 'next/image'

import { SIGNAL_SHOTS, type Shot } from '@/features/site/components/campaign/try-content'
import { USE_FAN_HEADING, USE_FAN_TEXT } from '@/features/site/components/campaign/use-content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

/** How each of the three cards sits in the fan: left leans out, the middle stands, right leans out. */
const POSITIONS = [
  '-mr-5 -rotate-6 translate-y-3 sm:-mr-8',
  'relative z-10 scale-105',
  '-ml-5 rotate-6 translate-y-3 sm:-ml-8',
] as const

function FanCard({ shot, position }: { shot: Shot; position: string }): JSX.Element {
  return (
    <li
      className={cn(
        'bg-card ring-border w-[36%] max-w-[300px] rounded-xl p-1.5 shadow-md ring-1 shadow-black/10',
        position,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
        <Image
          src={shot.src}
          alt={shot.alt}
          fill
          sizes="(min-width: 640px) 300px, 36vw"
          className="object-cover object-left-top"
        />
      </div>
    </li>
  )
}

/** One statement, three overlapping screenshots, and a short paragraph underneath. */
export function FannedShots(): JSX.Element {
  return (
    <section aria-labelledby="use-fan-heading" className={`${HOME_CONTAINER} py-14 sm:py-20`}>
      <h2
        id="use-fan-heading"
        className="text-foreground mx-auto max-w-2xl text-center text-3xl leading-[1.15] font-medium tracking-tight text-balance sm:text-[2.6rem]"
      >
        {USE_FAN_HEADING}
      </h2>
      <ul className="mx-auto mt-12 flex max-w-3xl items-center justify-center">
        {SIGNAL_SHOTS.map((shot, i) => (
          <FanCard key={shot.src} shot={shot} position={POSITIONS[i] ?? ''} />
        ))}
      </ul>
      <p className="text-muted-foreground mx-auto mt-12 max-w-xl text-center text-[15px] leading-relaxed text-pretty">
        {USE_FAN_TEXT}
      </p>
    </section>
  )
}
