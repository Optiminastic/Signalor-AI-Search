import Image from 'next/image'
import Link from 'next/link'

import {
  LANDING_PRIMARY_CTA_CLASS,
  LANDING_SECONDARY_CTA_CLASS,
} from '@/features/site/components/landing/constants'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'

/**
 * Full-bleed demo band: the product screenshot sits on a brand-orange painterly
 * panel whose vertical edges cross the section rules, marked with grid handles.
 *
 * `priority` because this is the hero's largest paint — letting it lazy-load
 * would leave an orange void above the fold on first render.
 */
function HeroShowcase(): JSX.Element {
  return (
    <div className="border-border border-b">
      <div className="border-border max-w-8xl relative mx-auto border-x">
        <GridCornerHandles top bottom />
        <div className="bg-primary relative mx-auto max-w-6xl overflow-hidden rounded-md p-2 sm:p-2.5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[url('/hero-texture.svg')] bg-cover opacity-60 mix-blend-overlay"
          />
          <div className="relative overflow-hidden rounded-sm shadow-md shadow-black/15">
            <Image
              src="/hero.png"
              alt="The signalor.ai dashboard showing LLM visibility score, share of voice across AI engines, and prioritised actions"
              width={2940}
              height={1402}
              priority
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="block w-full"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * The headline, split so each word can stagger in. Kept as data rather than
 * split at runtime so the punctuation stays attached to the right word.
 */
const HEADLINE: ReadonlyArray<{ text: string; underlined?: boolean; after?: string }> = [
  { text: 'Signalor' },
  { text: 'does' },
  { text: 'what' },
  { text: 'Claude' },
  // The period sits outside the underline but inside the same word, so it never
  // wraps onto its own line.
  { text: "can't", underlined: true, after: '.' },
  { text: 'Get' },
  { text: 'your' },
  { text: 'brand' },
  { text: 'into' },
  { text: 'AI' },
  { text: 'answers.' },
]

/** Two-button conversion row: free analyzer as primary, demo as secondary. */
function HeroCtaButtons(): JSX.Element {
  return (
    <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
      <Link href="/tools/url-analyzer" className={LANDING_PRIMARY_CTA_CLASS}>
        Get your free GEO score
      </Link>
      <Link href="/contact-sales" className={LANDING_SECONDARY_CTA_CLASS}>
        Get a demo
      </Link>
    </div>
  )
}

export function HomeHero(): JSX.Element {
  return (
    <section aria-labelledby="home-hero-heading">
      <div className="border-border max-w-8xl relative mx-auto border-x border-b px-6 pt-14 pb-12 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_65%_at_50%_0%,rgba(224,74,61,0.05),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-4xl text-center">
          <h1
            id="home-hero-heading"
            className="text-foreground text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]"
          >
            {HEADLINE.map((word, index) => (
              <span
                key={word.text + index}
                // inline-block so the transform applies; the trailing space is a
                // separate node so words still wrap and read normally to a
                // screen reader.
                className="motion-safe:animate-rise-in inline-block"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                {word.underlined ? (
                  <span className="decoration-primary/60 underline decoration-dashed decoration-2 underline-offset-4">
                    {word.text}
                  </span>
                ) : (
                  word.text
                )}
                {word.after}
              </span>
            )).flatMap((node, index) => (index === 0 ? [node] : [' ', node]))}
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty sm:text-lg">
            Score how citable your site is across ChatGPT, Claude, Gemini, and Perplexity — then
            ship the fixes that get you cited in AI answers.
          </p>
          <HeroCtaButtons />
          <p className="text-muted-foreground/80 mt-4 text-[13px] font-medium">
            Free score in ~60 seconds · No sign-up needed · No card required
          </p>
        </div>
      </div>
      <HeroShowcase />
    </section>
  )
}
