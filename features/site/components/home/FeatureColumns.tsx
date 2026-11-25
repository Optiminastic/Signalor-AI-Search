import Link from 'next/link'

import { HOME_CONTAINER, HOME_PRIMARY_BUTTON } from '@/features/site/components/home/home-styles'
import { ArrowRight } from '@/features/site/components/icons'
import { cn } from '@/lib/utils'

interface Feature {
  title: string
  text: string
  href: string
}

const FEATURES: readonly Feature[] = [
  {
    title: 'GEO score in about 60 seconds',
    text: 'Paste a URL and get a 0 to 100 score across six pillars, with the fixes ranked by how much each one moves the score.',
    href: '/tools/url-analyzer',
  },
  {
    title: 'Prompt tracking across 8 engines',
    text: 'See how ChatGPT, Claude, Gemini, Perplexity and more answer the questions your buyers ask, and where you are missing.',
    href: '/prompt-tracking',
  },
  {
    title: 'Share of AI answers vs competitors',
    text: 'Know which rivals AI recommends instead of you, engine by engine, and which sources it cites for them.',
    href: '/ai-visibility',
  },
  {
    title: 'Fixes the agent ships for you',
    text: 'The agent drafts schema, content and outreach for your approval, sends what you approve, and tracks the result.',
    href: '/recommendations',
  },
]

function FeatureItem({ feature, active }: { feature: Feature; active: boolean }): JSX.Element {
  return (
    <li className={cn('flex flex-col border-l pl-4', active ? 'border-primary' : 'border-border')}>
      <h3 className="text-foreground text-[15px] leading-snug font-semibold">{feature.title}</h3>
      <p className="text-muted-foreground mt-2 text-[13.5px] leading-relaxed">{feature.text}</p>
      <Link
        href={feature.href}
        className="text-primary-ink mt-4 inline-flex items-center gap-1 text-[13.5px] font-medium hover:underline"
      >
        Learn more
        <ArrowRight className="size-3.5" />
      </Link>
    </li>
  )
}

/** Section heading left, the main action right, then four features side by side. */
export function FeatureColumns(): JSX.Element {
  return (
    <section aria-labelledby="home-features-heading" className={`${HOME_CONTAINER} py-20 sm:py-28`}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h2
          id="home-features-heading"
          className="text-foreground max-w-md text-3xl leading-[1.15] font-semibold tracking-tight sm:text-4xl"
        >
          Features that make AI visibility simple
        </h2>
        <Link href="/ai-visibility" className={`${HOME_PRIMARY_BUTTON} self-start sm:self-auto`}>
          Explore all features
          <ArrowRight className="size-4" />
        </Link>
      </div>
      <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, index) => (
          <FeatureItem key={feature.title} feature={feature} active={index === 0} />
        ))}
      </ul>
    </section>
  )
}
