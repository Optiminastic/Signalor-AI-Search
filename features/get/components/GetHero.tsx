import Image from 'next/image'

import { GET_HEADLINE_LINES, GET_PRICING_HREF, GET_SIGN_UP_HREF, GET_SUBLINE } from '../constants'

import { GetButton } from './GetButton'

export function GetHero(): JSX.Element {
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="bg-muted relative min-h-[120px] w-full flex-1 overflow-hidden">
        <Image
          src="/get/hero.webp"
          alt="Two figures in white robes stand between marble columns, looking out at a calm sea and a single sailboat"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="grid shrink-0 gap-4 px-5 py-5 sm:px-8 md:grid-cols-[1fr_auto] md:items-end md:gap-8 md:py-7">
        <h1 className="text-foreground font-[family-name:var(--font-get-serif)] text-[clamp(1.875rem,min(5.5vw,7svh),4rem)] leading-[1.04] font-normal tracking-[-0.02em]">
          {GET_HEADLINE_LINES.map(line => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>

        <div className="max-w-xs md:pb-2">
          <p className="text-muted-foreground text-[13px] leading-relaxed">{GET_SUBLINE}</p>
          <div className="mt-5 flex items-center gap-2">
            <GetButton href={GET_PRICING_HREF} variant="dark">
              Get signalor.ai
            </GetButton>
            <GetButton href={GET_SIGN_UP_HREF} variant="soft">
              Try for free
            </GetButton>
          </div>
        </div>
      </div>
    </section>
  )
}
