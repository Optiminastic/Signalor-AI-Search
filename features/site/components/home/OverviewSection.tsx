import Image from 'next/image'

import { ENGINES } from '@/features/site/components/home/engines'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'
import { Reveal } from '@/features/site/components/motion/reveal'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

interface Fact {
  value: string
  label: string
}

/** Facts about the product itself; every one is true on any plan. */
const FACTS: readonly Fact[] = [
  { value: '8', label: 'AI engines checked' },
  { value: '~60 s', label: 'to your first score' },
  { value: '6', label: 'pillars scored 0 to 100' },
  { value: 'Weekly', label: 're-checks of your prompts' },
]

function Facts(): JSX.Element {
  return (
    <Reveal>
      <dl className="border-border mt-14 grid grid-cols-2 border-y lg:grid-cols-4">
        {FACTS.map((fact, index) => (
          <div
            key={fact.label}
            className={cn(
              'border-border flex flex-col gap-1 py-6 pr-4',
              index % 2 === 1 && 'border-l pl-5 lg:pl-6',
              index >= 2 && 'border-t lg:border-t-0',
              index === 2 && 'lg:border-l lg:pl-6',
            )}
          >
            <dt className="text-muted-foreground order-2 text-[13px]">{fact.label}</dt>
            <dd className="text-foreground order-1 text-3xl font-semibold tracking-tight tabular-nums">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </Reveal>
  )
}

function EngineRow(): JSX.Element {
  return (
    <Stagger as="ul" className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-4">
      {ENGINES.map(engine => (
        <StaggerItem
          as="li"
          effect="pop"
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
        </StaggerItem>
      ))}
    </Stagger>
  )
}

/** Why it matters, as one statement set to the right, then the product facts and the engines. */
export function OverviewSection(): JSX.Element {
  return (
    <section aria-labelledby="home-overview-heading" className={`${HOME_CONTAINER} pt-20 sm:pt-28`}>
      <h2
        id="home-overview-heading"
        className="text-foreground max-w-3xl text-2xl leading-snug font-medium tracking-tight text-balance sm:text-[2rem] lg:ml-auto"
      >
        Your buyers now ask AI which brand to choose.{' '}
        <span className="text-muted-foreground">
          If the answer names a competitor, you never get the visit. Signalor shows what AI says
          about you and what to change so it names you.
        </span>
      </h2>
      <Facts />
      <EngineRow />
    </section>
  )
}
