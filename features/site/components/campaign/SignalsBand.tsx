import { SIGNAL_CARDS } from '@/features/site/components/campaign/content'
import {
  SIGNALS_HEADING,
  SIGNALS_TEXT,
  SIGNAL_VISUALS,
} from '@/features/site/components/campaign/try-content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'

/** The dark band: one line about buyers and AI, then the three signals, each with its piece of the product. */
export function SignalsBand(): JSX.Element {
  return (
    <section aria-labelledby="try-signals-heading" className={`${HOME_CONTAINER} py-14 sm:py-20`}>
      <div className="rounded-2xl bg-neutral-900 px-5 py-12 sm:px-10 sm:py-16">
        <h2
          id="try-signals-heading"
          className="max-w-2xl text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-[2.6rem]"
        >
          {SIGNALS_HEADING}
        </h2>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/70">{SIGNALS_TEXT}</p>
        <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-3 lg:gap-x-5 lg:gap-y-5">
          {SIGNAL_CARDS.map((card, i) => {
            const visual = SIGNAL_VISUALS[i]
            return (
              <li
                key={card.title}
                className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 md:items-center md:gap-8 lg:row-span-2 lg:grid-cols-[minmax(0,1fr)] lg:grid-rows-subgrid lg:items-stretch lg:gap-5"
              >
                {visual && (
                  <div role="img" aria-label={visual.label} className="flex items-stretch">
                    <visual.Piece />
                  </div>
                )}
                <div>
                  <p className="mb-1.5 text-[12.5px] font-semibold text-white/60">{card.eyebrow}</p>
                  <h3 className="text-[15px] font-semibold text-white">{card.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-white/70">{card.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
