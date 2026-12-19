import Link from 'next/link'

import { ArrowRight } from '@/features/site/components/icons'
import { TrackerExampleCard } from '@/features/site/components/ai-visibility-tracker/tracker-example-card'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'

interface TrackerHeroProps {
  engine: TrackerEngine
}

/** Headline, CTAs and a mock tracked prompt for one engine. */
export function TrackerHero({ engine }: TrackerHeroProps): React.JSX.Element {
  const { hero } = engine
  return (
    <section className="relative px-6 pt-14 pb-16 md:pt-20 md:pb-20 lg:px-12">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div>
          <div className="bg-card ring-border inline-flex items-center gap-2 rounded-full px-3 py-1 shadow-sm ring-1 shadow-black/5">
            <span className="bg-primary h-1.5 w-1.5 rounded-full" aria-hidden />
            <span className="text-foreground text-sm">AI visibility tracker · {engine.name}</span>
          </div>
          <h1 className="text-foreground mt-7 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {hero.headline}{' '}
            <span className="decoration-primary/60 underline decoration-dashed decoration-2 underline-offset-[6px]">
              {hero.accent}
            </span>
          </h1>
          <p className="text-muted-foreground mt-5 max-w-xl text-lg leading-relaxed text-pretty">
            {hero.sub}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={hero.primary.href}
              className="bg-primary-strong inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              {hero.primary.label}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href={hero.secondary.href}
              className="ring-border bg-card text-foreground hover:bg-muted/50 inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-medium shadow-sm ring-1 transition"
            >
              {hero.secondary.label}
            </Link>
          </div>
          {engine.notice && (
            <p className="text-muted-foreground mt-5 flex items-center gap-2 text-sm">
              <span className="bg-warning h-1.5 w-1.5 shrink-0 rounded-full" aria-hidden />
              {engine.notice}
            </p>
          )}
        </div>
        <TrackerExampleCard example={engine.example} />
      </div>
    </section>
  )
}
