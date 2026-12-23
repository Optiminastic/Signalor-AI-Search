import type { Metadata } from 'next'

import { CardSection } from '@/features/site/components/campaign/CardSection'
import { FactStrip } from '@/features/site/components/campaign/FactStrip'
import { LandingHero } from '@/features/site/components/campaign/LandingHero'
import { LandingShell } from '@/features/site/components/campaign/LandingShell'
import { FACTS, SIGNAL_CARDS } from '@/features/site/components/campaign/content'
import { CtaPanel } from '@/features/site/components/home/CtaPanel'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Get your free AI visibility score',
  description:
    'Paste your website and get a free GEO score in about 60 seconds. See how AI engines mention your brand. No account needed.',
  path: '/try',
})

export default function TryPage(): JSX.Element {
  return (
    <LandingShell>
      <LandingHero />
      <FactStrip facts={FACTS} />
      <CardSection
        id="try-signals-heading"
        title="Grounded in the signals AI actually uses"
        text="Every prompt, answer, source and sentiment for your brand, in one place."
        cards={SIGNAL_CARDS}
      />
      <CtaPanel />
    </LandingShell>
  )
}
