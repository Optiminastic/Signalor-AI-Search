import { SIGNAL_VISUALS, type Visual } from '@/features/site/components/campaign/try-content'
import { USE_FAN_HEADING, USE_FAN_TEXT } from '@/features/site/components/campaign/use-content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

/** How each card sits in the fan: left leans out, the middle stands, right leans out. A phone shows the middle one. */
const POSITIONS = [
  'hidden md:block -mr-8 -rotate-6 translate-y-3',
  'relative z-10 md:scale-105',
  'hidden md:block -ml-8 rotate-6 translate-y-3',
] as const

function FanCard({ visual, position }: { visual: Visual; position: string }): JSX.Element {
  return (
    <li className={cn('w-full max-w-[320px]', position)}>
      <div role="img" aria-label={visual.label}>
        <visual.Piece />
      </div>
    </li>
  )
}

/** One statement, three overlapping pieces of the product, and a short paragraph underneath. */
export function FannedShots(): JSX.Element {
  return (
    <section aria-labelledby="use-fan-heading" className={`${HOME_CONTAINER} py-14 sm:py-20`}>
      <h2
        id="use-fan-heading"
        className="text-foreground mx-auto max-w-2xl text-center text-3xl leading-[1.15] font-medium tracking-tight text-balance sm:text-[2.6rem]"
      >
        {USE_FAN_HEADING}
      </h2>
      <ul className="mx-auto mt-12 flex max-w-4xl items-center justify-center">
        {SIGNAL_VISUALS.map((visual, i) => (
          <FanCard key={visual.label} visual={visual} position={POSITIONS[i] ?? ''} />
        ))}
      </ul>
      <p className="text-muted-foreground mx-auto mt-12 max-w-xl text-center text-[15px] leading-relaxed text-pretty">
        {USE_FAN_TEXT}
      </p>
    </section>
  )
}
