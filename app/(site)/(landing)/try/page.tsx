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
  title: 'Rank your brand No. 1 on the internet',
  description:
    "Enroll in the world's most powerful SEO agent. See how ChatGPT, Gemini, Claude and Perplexity mention your brand, and what to fix first.",
  path: '/try',
})

export default function TryPage(): JSX.Element {
  return (
    <LandingShell>
      <TryHero />
      <FactStrip facts={FACTS} />
      <SignalsBand />
      <HowItWorks />
      <CtaPanel variant="signUp" />
    </LandingShell>
  )
}
