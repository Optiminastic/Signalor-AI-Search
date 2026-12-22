import Image from 'next/image'
import Link from 'next/link'

import { HOW_IT_WORKS_STEPS } from '@/features/landing/how-it-works-data'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

const WHITE_BUTTON =
  'inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-4 text-[14px] font-semibold text-neutral-900 transition-[translate,background-color] hover:bg-white/90 motion-safe:hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function Steps(): JSX.Element {
  return (
    <Stagger as="ol" className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {HOW_IT_WORKS_STEPS.map(step => (
        <StaggerItem as="li" key={step.n} className="border-t border-white/15 pt-5">
          <span className="text-[13px] font-semibold text-white/50 tabular-nums">{step.n}</span>
          <h3 className="mt-2 text-[16px] font-semibold text-white">{step.title}</h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/65">{step.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  )
}

/** The four steps on a dark band, with the dashboard they lead to rising from its bottom edge. */
export function HowItWorksDark(): JSX.Element {
  return (
    <section aria-labelledby="home-how-heading" className={`${HOME_CONTAINER} py-20 sm:py-28`}>
      <div className="overflow-hidden rounded-2xl bg-neutral-950 px-5 pt-14 ring-1 ring-white/10 sm:px-10 sm:pt-20 dark:bg-neutral-900">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2
              id="home-how-heading"
              className="text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-4xl"
            >
              From your URL to a fix list in minutes
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/65">
              No code and no install. Most brands see their first score in about a minute.
            </p>
          </div>
          <Link
            href="/tools/url-analyzer"
            className={`${WHITE_BUTTON} shrink-0 self-start sm:self-auto`}
          >
            Start with your URL
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <Steps />
        <div className="relative mx-auto mt-14 aspect-[16/8] max-w-5xl overflow-hidden rounded-t-xl ring-1 ring-white/10">
          <Image
            src="/hero.png"
            alt="The Signalor dashboard: priority actions, the AI visibility score and rank, share of voice by engine and recommendation rate"
            fill
            sizes="(min-width: 1024px) 1024px, 92vw"
            className="object-cover object-top"
          />
        </div>
      </div>
    </section>
  )
}
