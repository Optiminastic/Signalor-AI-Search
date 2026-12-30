import { SITE_URL } from '@/features/site/lib/seo'

import { GET_PAGE_DESCRIPTION, GET_PAGE_TITLE, GET_SITE_URL } from './constants'
import { GET_STEPS } from './steps'

type JsonLdNode = Record<string, unknown>

/** The page itself, tied to the site and product records the layout already publishes. */
export function getWebPageJsonLd(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${GET_SITE_URL}#webpage`,
    url: GET_SITE_URL,
    name: GET_PAGE_TITLE,
    description: GET_PAGE_DESCRIPTION,
    inLanguage: 'en',
    isPartOf: { '@id': `${SITE_URL}#website` },
    about: { '@id': `${SITE_URL}#software` },
  }
}

/** The "how it works" steps, word for word as the page shows them. */
export function getHowToJsonLd(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to improve your brand’s visibility in AI search with Signalor.ai',
    step: GET_STEPS.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.title,
      text: step.text,
      url: `${GET_SITE_URL}#how-it-works`,
    })),
  }
}
