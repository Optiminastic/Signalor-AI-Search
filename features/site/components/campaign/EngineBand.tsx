import Image from 'next/image'

import { CAMPAIGN_ENGINES } from '@/features/site/components/campaign/content'
import { engineNamed, type Engine } from '@/features/site/components/home/engines'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

const BAND_ENGINES: readonly Engine[] = CAMPAIGN_ENGINES.flatMap(name => engineNamed(name) ?? [])

/** A notched label on the hero card's bottom edge, then a row of the AI engines tracked. */
export function EngineBand(): JSX.Element {
  return (
    <section aria-label="AI engines signalor.ai tracks" className={`${HOME_CONTAINER} pb-2`}>
      <p className="bg-background ring-border text-foreground relative z-10 mx-auto -mt-4 w-fit rounded-full px-4 py-1.5 text-[12.5px] font-medium ring-1">
        Tracks {BAND_ENGINES.length} AI engines
      </p>
      <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-9 gap-y-4">
        {BAND_ENGINES.map(engine => (
          <li
            key={engine.name}
            className="text-foreground/75 flex items-center gap-2 text-[14px] font-medium"
          >
            <Image
              src={engine.logo}
              alt=""
              width={20}
              height={20}
              className={cn('size-5', engine.invertInDark && 'dark:invert')}
            />
            {engine.name}
          </li>
        ))}
      </ul>
    </section>
  )
}
