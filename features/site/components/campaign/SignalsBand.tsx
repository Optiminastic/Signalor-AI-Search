import Image from 'next/image'

import { SIGNAL_CARDS } from '@/features/site/components/campaign/content'
import {
  SIGNALS_HEADING,
  SIGNALS_TEXT,
  SIGNAL_SHOTS,
} from '@/features/site/components/campaign/try-content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'

/** The dark band: one line about buyers and AI, then the three signals, each with its screen. */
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
        <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {SIGNAL_CARDS.map((card, i) => {
            const shot = SIGNAL_SHOTS[i]
            return (
              <li key={card.title} className="bg-card rounded-xl p-2.5">
                {shot && (
                  <div className="ring-border relative aspect-[4/3] overflow-hidden rounded-lg ring-1">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(min-width: 768px) 340px, 100vw"
                      className="object-cover object-left-top"
                    />
                  </div>
                )}
                <div className="px-2.5 pt-4 pb-3">
                  <p className="text-primary-ink mb-1.5 text-[12.5px] font-semibold">
                    {card.eyebrow}
                  </p>
                  <h3 className="text-foreground text-[15px] font-semibold">{card.title}</h3>
                  <p className="text-muted-foreground mt-1 text-[13.5px] leading-relaxed">
                    {card.text}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
