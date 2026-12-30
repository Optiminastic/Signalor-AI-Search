import type * as Navigation from 'next/navigation'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { GET_PAGE_DESCRIPTION, GET_PAGE_TITLE } from '../constants'
import { GET_FAQ } from '../faq'
import { GET_STEPS } from '../steps'
import { getHowToJsonLd } from '../structured-data'

import { GetHero } from './GetHero'
import { GetNav } from './GetNav'
import { FeatureGrid } from './page/FeatureGrid'
import { NeedsYou } from './page/NeedsYou'
import { Plans } from './page/Plans'
import { Questions } from './page/Questions'
import { Steps } from './page/Steps'

// The links on the page read the app router, which only exists inside a running app.
vi.mock('next/navigation', async original => ({
  ...(await original<typeof Navigation>()),
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}))

/** The href of the link whose text is `label`. */
function hrefOf(html: string, label: string): string | undefined {
  return html.match(new RegExp(`<a[^>]*href="([^"]*)"[^>]*>${label}</a>`))?.[1]
}

describe('GetHero', () => {
  const html = renderToStaticMarkup(<GetHero />)

  it('offers pricing beside sign-up, and no free-score page', () => {
    expect(hrefOf(html, 'See pricing')).toBe('/pricing')
    expect(html).not.toContain('href="/try"')
  })

  it('sends "Get Signalor.ai" straight to sign up', () => {
    expect(hrefOf(html, 'Get Signalor.ai')).toBe('/sign-up')
  })
})

describe('GetNav', () => {
  it("carries the main site's menu and its own sign-up button", () => {
    const html = renderToStaticMarkup(<GetNav />)
    for (const label of ['Product', 'Pricing', 'Resources']) expect(html).toContain(label)
    expect(html).toContain('href="/ai-visibility"')
    expect(hrefOf(html, 'Get started')).toBe('/sign-up')
  })
})

describe('GET_FAQ', () => {
  it('finds every shared answer and does not send buyers to the free analyzer', () => {
    expect(GET_FAQ).toHaveLength(6)
    expect(GET_FAQ.at(-1)?.answer).not.toContain('analyzer')
  })
})

describe('NeedsYou', () => {
  it('starts with work waiting and promises nothing goes out without a yes', () => {
    const html = renderToStaticMarkup(<NeedsYou />)
    expect(html).toContain('Approve')
    expect(html).toContain('without your yes')
  })
})

describe('search and structured data', () => {
  it('keeps the title and description inside what search results show', () => {
    expect(GET_PAGE_TITLE.length).toBeLessThanOrEqual(50)
    expect(GET_PAGE_DESCRIPTION.length).toBeLessThanOrEqual(180)
  })

  it('keeps every step in the page, and publishes the same words', () => {
    const html = renderToStaticMarkup(<Steps />)
    const published = JSON.stringify(getHowToJsonLd())
    for (const step of GET_STEPS) {
      expect(html).toContain(step.text)
      expect(published).toContain(step.text)
    }
  })

  it('has one main heading', () => {
    const html = renderToStaticMarkup(
      <>
        <GetHero />
        <FeatureGrid />
        <Steps />
        <Plans />
        <Questions />
      </>,
    )
    expect(html.match(/<h1/g)).toHaveLength(1)
  })
})
