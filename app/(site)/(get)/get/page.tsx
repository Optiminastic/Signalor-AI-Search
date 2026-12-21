import type { Metadata } from 'next'

import { GetEngineStrip } from '@/features/get/components/GetEngineStrip'
import { GetHero } from '@/features/get/components/GetHero'
import { GetNav } from '@/features/get/components/GetNav'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Get signalor.ai, AI search visibility for your brand',
  description:
    'Track, fix and grow how ChatGPT, Gemini and Perplexity talk about your brand. Choose a plan and start with signalor.ai.',
  path: '/get',
})

export default function GetPage(): JSX.Element {
  return (
    <main className="flex h-svh flex-col overflow-hidden">
      <GetNav />
      <GetHero />
      <GetEngineStrip />
    </main>
  )
}
