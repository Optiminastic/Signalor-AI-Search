import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CardSection } from '@/features/site/components/campaign/CardSection'
import { FactStrip } from '@/features/site/components/campaign/FactStrip'
import { HowItWorks } from '@/features/site/components/campaign/HowItWorks'
import { LandingHero } from '@/features/site/components/campaign/LandingHero'
import { LandingShell } from '@/features/site/components/campaign/LandingShell'
import { FACTS } from '@/features/site/components/campaign/content'
import { LANDING_THEMES, landingTheme } from '@/features/site/components/campaign/theme-content'
import { CtaPanel } from '@/features/site/components/home/CtaPanel'
import { FaqSection } from '@/features/site/components/home/FaqSection'
import { buildMetadata } from '@/features/site/lib/seo'

interface ThemePageProps {
  params: Promise<{ theme: string }>
}

/** Only the themes in LANDING_THEMES exist; any other slug is a 404. */
export const dynamicParams = false

export function generateStaticParams(): { theme: string }[] {
  return LANDING_THEMES.map(theme => ({ theme: theme.slug }))
}

export async function generateMetadata({ params }: ThemePageProps): Promise<Metadata> {
  const theme = landingTheme((await params).theme)
  if (!theme) return {}
  return buildMetadata({
    title: theme.metaTitle,
    description: theme.metaDescription,
    path: `/lp/${theme.slug}`,
    keywords: [...theme.keywords],
  })
}

/** A keyword landing page: one ad theme's headline, features and questions, ending in sign-up. */
export default async function ThemePage({ params }: ThemePageProps): Promise<JSX.Element> {
  const theme = landingTheme((await params).theme)
  if (!theme) notFound()
  return (
    <LandingShell>
      <LandingHero
        headingId="theme-hero-heading"
        eyebrow={theme.eyebrow}
        heading={theme.headline}
        subline={theme.subline}
        text={theme.text}
        photo={theme.photo}
        shot={theme.shot}
      />
      <FactStrip facts={FACTS} />
      <CardSection
        id="theme-cards-heading"
        title={theme.cardsTitle}
        text={theme.cardsText}
        cards={theme.cards}
      />
      <HowItWorks />
      <FaqSection title="Frequently asked questions" items={[...theme.faq]} />
      <CtaPanel variant="signUp" />
    </LandingShell>
  )
}
