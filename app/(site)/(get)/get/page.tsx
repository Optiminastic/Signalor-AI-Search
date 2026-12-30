import type { Metadata } from 'next'

import { GetHero } from '@/features/get/components/GetHero'
import { GetNav } from '@/features/get/components/GetNav'
import { AgentFilm } from '@/features/get/components/page/AgentFilm'
import { ClientGrid } from '@/features/get/components/page/ClientGrid'
import { ClosingBanner } from '@/features/get/components/page/ClosingBanner'
import { Coverage } from '@/features/get/components/page/Coverage'
import { FeatureGrid } from '@/features/get/components/page/FeatureGrid'
import { Frame } from '@/features/get/components/page/Frame'
import { NeedsYou } from '@/features/get/components/page/NeedsYou'
import { Plans } from '@/features/get/components/page/Plans'
import { Questions } from '@/features/get/components/page/Questions'
import { Steps } from '@/features/get/components/page/Steps'
import {
  GET_DARK_CANVAS,
  GET_PAGE_DESCRIPTION,
  GET_PAGE_KEYWORDS,
  GET_PAGE_TITLE,
  GET_SITE_URL,
} from '@/features/get/constants'
import { GET_FAQ } from '@/features/get/faq'
import { getHowToJsonLd, getWebPageJsonLd } from '@/features/get/structured-data'
import { HomeMotionScope } from '@/features/site/components/home/home-motion'
import { HomeThemeScope } from '@/features/site/components/home/home-theme'
import { SiteFooter } from '@/features/site/components/home/SiteFooter'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { buildMetadata, faqJsonLd } from '@/features/site/lib/seo'

// The page is served from its own host, so that host is its canonical address
// and the /get route on the main site is never indexed as a duplicate.
const baseMetadata = buildMetadata({
  title: GET_PAGE_TITLE,
  description: GET_PAGE_DESCRIPTION,
  keywords: GET_PAGE_KEYWORDS,
  path: '/get',
})

export const metadata: Metadata = {
  ...baseMetadata,
  alternates: { canonical: GET_SITE_URL },
  openGraph: { ...baseMetadata.openGraph, url: GET_SITE_URL },
}

export default function GetPage(): JSX.Element {
  return (
    <>
      <JsonLd id="ld-get-page" data={getWebPageJsonLd()} />
      <JsonLd id="ld-get-howto" data={getHowToJsonLd()} />
      <JsonLd id="ld-get-faq" data={faqJsonLd([...GET_FAQ])} />
      <HomeThemeScope className="get-scope" darkCanvas={GET_DARK_CANVAS}>
        <GetNav />
        <main>
          <Frame>
            <GetHero />
            <ClientGrid />
            <FeatureGrid />
            <NeedsYou />
            <Steps />
            <AgentFilm />
            <Coverage />
            <Plans />
            <Questions />
            <ClosingBanner />
          </Frame>
        </main>
        <HomeMotionScope>
          <SiteFooter />
        </HomeMotionScope>
      </HomeThemeScope>
    </>
  )
}
