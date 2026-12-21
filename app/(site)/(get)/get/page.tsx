import type { Metadata } from 'next'

import { GET_SITE_URL } from '@/features/get/constants'
import { GetClientsStrip } from '@/features/get/components/GetClientsStrip'
import { GetHero } from '@/features/get/components/GetHero'
import { GetNav } from '@/features/get/components/GetNav'
import { buildMetadata } from '@/features/site/lib/seo'

// The page is served from its own host, so that host is its canonical address
// and the /get route on the main site is never indexed as a duplicate.
const baseMetadata = buildMetadata({
  title: 'Get signalor.ai, AI search visibility for your brand',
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
    <main className="flex h-svh flex-col overflow-hidden">
      <GetNav />
      <GetHero />
      <GetClientsStrip />
    </main>
  )
}
