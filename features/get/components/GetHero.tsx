import Image from 'next/image'

import { AdLink } from '@/features/site/components/analytics/ad-link'
import { ENGINES } from '@/features/site/components/home/engines'
import { cn } from '@/lib/utils'

import { GET_OUTLINE_BUTTON, GET_PRIMARY_BUTTON } from '../button-styles'
import { GET_HEADLINE_LINES, GET_PRICING_HREF, GET_SIGN_UP_HREF, GET_SUBLINE } from '../constants'

import { ButtonBeam } from './ButtonBeam'
import { HeroBackdrop } from './HeroBackdrop'
import { ProductShowcase } from './showcase/ProductShowcase'

const HERO_BUTTON_SIZE = 'h-11 px-5 text-[15px]'

/** The engines Signalor.ai tracks, in a small pill above the headline. */
function EnginePill(): JSX.Element {
  return (
    <p className="border-border bg-card text-foreground inline-flex h-9 items-center gap-2.5 rounded-full border px-4 text-[13.5px] font-medium shadow-xs">
      <span className="flex items-center gap-1.5">
        {ENGINES.map(engine => (
          <Image
            key={engine.name}
            src={engine.logo}
            alt={engine.name}
            width={16}
            height={16}
            className="size-4"
          />
        ))}
      </span>
      <span className="whitespace-nowrap">
        AI visibility<span className="max-sm:hidden">, tracked in one place</span>
      </span>
    </p>
  )
}

/** The headline in two tones: black, then grey. */
function Headline(): JSX.Element {
  return (
    <h1
      id="get-hero-heading"
      className="mt-6 text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.75rem]"
    >
      {GET_HEADLINE_LINES.map((line, index) => (
        <span
          key={line}
          className={cn('block', index === 0 ? 'text-foreground' : 'text-muted-foreground')}
        >
          {line}{' '}
        </span>
      ))}
    </h1>
  )
}

/** Centred copy with the product itself right under it. */
export function GetHero(): JSX.Element {
  return (
    <section
      id="top"
      aria-labelledby="get-hero-heading"
      className="border-border relative border-b px-3 pt-28 pb-3 text-center sm:px-6 sm:pt-32 sm:pb-6"
    >
      <HeroBackdrop />
      <div className="relative">
        <EnginePill />
        <Headline />
        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-pretty sm:text-[19px]">
          {GET_SUBLINE}
        </p>
        <div className="mt-8 flex items-center justify-center gap-2.5">
          <ButtonBeam>
            <AdLink href={GET_SIGN_UP_HREF} className={cn(GET_PRIMARY_BUTTON, HERO_BUTTON_SIZE)}>
              Get Signalor.ai
            </AdLink>
          </ButtonBeam>
          <AdLink href={GET_PRICING_HREF} className={cn(GET_OUTLINE_BUTTON, HERO_BUTTON_SIZE)}>
            See pricing
          </AdLink>
        </div>
        <p className="text-muted-foreground mt-4 text-[13.5px]">Start free. No card needed.</p>
        <ProductShowcase />
      </div>
    </section>
  )
}
