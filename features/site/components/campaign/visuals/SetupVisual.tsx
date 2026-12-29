import Image from 'next/image'

import { SAMPLE_SITE } from '@/features/site/components/campaign/visuals/visual-sample'
import { VisualCard } from '@/features/site/components/campaign/visuals/VisualCard'
import { ENGINES } from '@/features/site/components/home/engines'
import { Check, Globe } from '@/features/site/components/icons'
import { cn } from '@/lib/utils'

/** The last engines in the list are still being asked. */
const DONE = 4

/** A website just added, and the engines being asked about it. */
export function SetupVisual(): JSX.Element {
  return (
    <VisualCard title="Your website">
      <div className="mt-3 flex items-center gap-2">
        <span className="border-border text-foreground flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 text-[14px] font-medium">
          <Globe className="text-muted-foreground size-4 shrink-0" />
          {SAMPLE_SITE}
        </span>
        <span className="bg-foreground text-background inline-flex h-10 shrink-0 items-center rounded-lg px-4 text-[13.5px] font-semibold">
          Add
        </span>
      </div>
      <p className="text-muted-foreground mt-5 text-[13px]">Asking the engines about your market</p>
      <ul className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(8.25rem,1fr))] gap-2">
        {ENGINES.map((engine, index) => (
          <li
            key={engine.name}
            className="border-border text-foreground flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[13px] font-medium"
          >
            <Image
              src={engine.logo}
              alt=""
              width={18}
              height={18}
              className={cn('size-[18px]', engine.invertInDark && 'dark:invert')}
            />
            <span className="min-w-0 flex-1 truncate">{engine.name}</span>
            {index < DONE ? (
              <Check className="text-success size-4 shrink-0" />
            ) : (
              <span className="bg-foreground/20 mr-1 size-2 shrink-0 rounded-full" />
            )}
          </li>
        ))}
      </ul>
    </VisualCard>
  )
}
