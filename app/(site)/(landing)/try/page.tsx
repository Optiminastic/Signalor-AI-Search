import type { Metadata } from 'next'

import { FactStrip } from '@/features/site/components/campaign/FactStrip'
import { HowItWorks } from '@/features/site/components/campaign/HowItWorks'
import { LandingShell } from '@/features/site/components/campaign/LandingShell'
import { SignalsBand } from '@/features/site/components/campaign/SignalsBand'
import { TryHero } from '@/features/site/components/campaign/TryHero'
import { FACTS } from '@/features/site/components/campaign/content'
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
      <TryHero />
      <FactStrip facts={FACTS} />
      <SignalsBand />
      <HowItWorks />
      <CtaPanel />
    </LandingShell>
  )
}
