import type { Metadata } from 'next'

import { CardSection } from '@/features/site/components/campaign/CardSection'
import { EngineBand } from '@/features/site/components/campaign/EngineBand'
import { FactStrip } from '@/features/site/components/campaign/FactStrip'
import { FannedShots } from '@/features/site/components/campaign/FannedShots'
import { LandingShell } from '@/features/site/components/campaign/LandingShell'
import { ProductTour } from '@/features/site/components/campaign/ProductTour'
import { UseHero } from '@/features/site/components/campaign/UseHero'
import {
  FACTS,
  FAQ,
  FEATURE_GROUPS,
  RESULT_FACTS,
  STACK_CARDS,
} from '@/features/site/components/campaign/content'
import { CtaPanel } from '@/features/site/components/home/CtaPanel'
import { FaqSection } from '@/features/site/components/home/FaqSection'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { buildMetadata, faqJsonLd } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Rank your brand No. 1 on the internet',
  description:
    'See what AI engines say about your brand, approve the fixes your GEO agent drafts, and follow a 30-60-90 day plan.',
  path: '/use',
})

export default function UsePage(): JSX.Element {
  return (
    <LandingShell>
      <JsonLd id="ld-use-faq" data={faqJsonLd([...FAQ])} />
      <UseHero />
      <EngineBand />
      <FannedShots />
      <ProductTour />
      <FactStrip facts={FACTS} />
      {FEATURE_GROUPS.map(group => (
        <CardSection key={group.id} {...group} />
      ))}
      <CardSection
        id="use-results-heading"
        title="Brands can monitor how their visibility changes"
        text="Every analysis is compared with the one before, so you can see what moved after each fix."
      >
        <FactStrip
          facts={RESULT_FACTS}
          note="Example figures. Your changes depend on your site and the prompts you track."
        />
      </CardSection>
      <CardSection
        id="use-stack-heading"
        title="Works with your stack"
        text="Connect your site, your analytics and your AI tools."
        cards={STACK_CARDS}
      />
      <FaqSection title="Frequently asked questions" items={FAQ} />
      <CtaPanel variant="signUp" />
    </LandingShell>
  )
}
