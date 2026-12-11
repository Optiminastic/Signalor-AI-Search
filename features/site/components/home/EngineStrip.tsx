import Image from 'next/image'

import { ENGINES } from '@/features/site/components/home/engines'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

/** One quiet row of the AI engines Signalor checks. */
export function EngineStrip(): JSX.Element {
  return (
    <section aria-label="AI engines Signalor tracks" className={`${HOME_CONTAINER} pt-16 pb-4`}>
      <p className="text-muted-foreground text-center text-[13px]">
        Tracking your brand across every major AI engine
      </p>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-9 gap-y-4">
        {ENGINES.map(engine => (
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
