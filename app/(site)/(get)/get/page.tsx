import type { Metadata } from 'next'

import { GET_SITE_URL } from '@/features/get/constants'
import { GetClientsStrip } from '@/features/get/components/GetClientsStrip'
import { GetHero } from '@/features/get/components/GetHero'
import { GetNav } from '@/features/get/components/GetNav'
import { FACTS, FAQ } from '@/features/site/components/campaign/content'
import { FactStrip } from '@/features/site/components/campaign/FactStrip'
import { HowItWorks } from '@/features/site/components/campaign/HowItWorks'
import { SignalsBand } from '@/features/site/components/campaign/SignalsBand'
import { CtaPanel } from '@/features/site/components/home/CtaPanel'
import { FaqSection } from '@/features/site/components/home/FaqSection'
import { HomeMotionScope } from '@/features/site/components/home/home-motion'
import { SiteFooter } from '@/features/site/components/home/SiteFooter'
import { buildMetadata } from '@/features/site/lib/seo'

// The page is served from its own host, so that host is its canonical address
// and the /get route on the main site is never indexed as a duplicate.
const baseMetadata = buildMetadata({
  title: 'Rank your brand No. 1 on the internet',
  description:
    'Track, fix and grow how ChatGPT, Gemini and Perplexity talk about your brand. Choose a plan and start with signalor.ai.',
  path: '/get',
})

export const metadata: Metadata = {
  ...baseMetadata,
  alternates: { canonical: GET_SITE_URL },
  openGraph: { ...baseMetadata.openGraph, url: GET_SITE_URL },
}

export default function GetPage(): JSX.Element {
  return (
    <main>
      {/* The first screen keeps a fixed height: the video sizes itself from it. */}
      <div className="flex h-svh min-h-[560px] flex-col">
        <GetNav />
        <GetHero />
        <GetClientsStrip />
      </div>
      <HomeMotionScope>
        <FactStrip facts={FACTS} />
        <SignalsBand />
        <HowItWorks />
        <FaqSection title="Frequently asked questions" items={FAQ} />
        <CtaPanel variant="signUp" />
        <SiteFooter />
      </HomeMotionScope>
    </main>
  )
}
