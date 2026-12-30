import { HomeMotionScope } from '@/features/site/components/home/home-motion'
import { HomeThemeScope } from '@/features/site/components/home/home-theme'
import { SiteFooter } from '@/features/site/components/home/SiteFooter'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { faqJsonLd } from '@/features/site/lib/seo'

import { GET_DARK_CANVAS } from '../constants'
import { GET_FAQ } from '../faq'
import { getHowToJsonLd, getWebPageJsonLd } from '../structured-data'

import { GetHero } from './GetHero'
import { GetNav } from './GetNav'
import { AgentFilm } from './page/AgentFilm'
import { ClientGrid } from './page/ClientGrid'
import { ClosingBanner } from './page/ClosingBanner'
import { Coverage } from './page/Coverage'
import { FeatureGrid } from './page/FeatureGrid'
import { Frame } from './page/Frame'
import { NeedsYou } from './page/NeedsYou'
import { Plans } from './page/Plans'
import { Questions } from './page/Questions'
import { Steps } from './page/Steps'

/** The whole landing page: the home page, also served at /get and get.signalor.ai for ads. */
export function GetLanding(): JSX.Element {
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
