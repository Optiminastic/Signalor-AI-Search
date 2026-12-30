import Image from 'next/image'

import { ENGINES } from '@/features/site/components/home/engines'

/** The one thing no plan holds back: every engine is checked on all of them. */
export function EngineStrip(): JSX.Element {
  return (
    <div className="border-border flex flex-col gap-5 border-t px-5 py-7 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-foreground text-[18px] font-medium tracking-tight">
        Six AI engines on every plan.{' '}
        <span className="text-muted-foreground">Plans differ by size, not by engine.</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {ENGINES.map(engine => (
          <li
            key={engine.name}
            className="bg-card border-border grid size-10 place-items-center rounded-lg border shadow-xs"
          >
            <Image
              src={engine.logo}
              alt={engine.name}
              title={engine.name}
              width={20}
              height={20}
              className="size-5"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
