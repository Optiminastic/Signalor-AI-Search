import { AdLink } from '@/features/site/components/analytics/ad-link'
import { HERO_EYEBROW, HERO_TEXT } from '@/features/site/components/campaign/content'
import { USE_HERO_SUBTITLE, USE_HERO_TITLE } from '@/features/site/components/campaign/use-content'
import { AgentVisual } from '@/features/site/components/campaign/visuals/AgentVisual'
import { FixesVisual } from '@/features/site/components/campaign/visuals/FixesVisual'
import { SetupVisual } from '@/features/site/components/campaign/visuals/SetupVisual'
import { SAMPLE_FIXES } from '@/features/site/components/campaign/visuals/visual-sample'
import { CalmBackdrop } from '@/features/site/components/home/CalmBackdrop'
import { HOME_CONTAINER, HOME_PRIMARY_BUTTON } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'

/** The Agent's card already shows the first fix. */
const OTHER_FIXES = SAMPLE_FIXES.slice(1)

const PANEL_LABEL =
  'Signalor in three steps with an example brand: the website is added, the Agent reports how visible it is in AI search, and the drafted fixes wait for approval'

/** Add a site, ask the Agent, approve the fixes. Below lg only the Agent is shown. */
function ProductPanel(): JSX.Element {
  return (
    <div
      role="img"
      aria-label={PANEL_LABEL}
      className="bg-muted ring-border relative isolate grid grid-cols-[minmax(0,1fr)] gap-5 overflow-hidden rounded-3xl px-3 py-6 ring-1 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] lg:px-6 [&>div>div]:h-full"
    >
      <CalmBackdrop centered />
      <div className="hidden lg:block">
        <SetupVisual />
      </div>
      <div className="mx-auto w-full max-w-xl">
        <AgentVisual />
      </div>
      <div className="hidden lg:block">
        <FixesVisual fixes={OTHER_FIXES} />
      </div>
    </div>
  )
}

/** The /use hero: a centred headline with the sign-up button, over a wide panel of the product. */
export function UseHero(): JSX.Element {
  return (
    <section aria-labelledby="use-hero-heading" className={`${HOME_CONTAINER} pt-14 sm:pt-20`}>
      <div className="text-center">
        <p className="text-primary-ink mb-4 text-[13px] font-semibold">{HERO_EYEBROW}</p>
        <h1
          id="use-hero-heading"
          className="text-foreground mx-auto max-w-4xl text-[2.25rem] leading-[1.08] font-medium tracking-tight text-balance sm:text-6xl"
        >
          {USE_HERO_TITLE}
        </h1>
        <p className="text-foreground mx-auto mt-5 max-w-2xl text-lg leading-snug font-medium text-balance sm:text-xl">
          {USE_HERO_SUBTITLE}
        </p>
        <p className="text-muted-foreground mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-balance">
          {HERO_TEXT}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <AdLink href="/sign-up" className={HOME_PRIMARY_BUTTON}>
            Create a free account
            <ArrowRight className="size-4" />
          </AdLink>
        </div>
      </div>
      <div className="mt-10 sm:mt-14">
        <ProductPanel />
      </div>
    </section>
  )
}
