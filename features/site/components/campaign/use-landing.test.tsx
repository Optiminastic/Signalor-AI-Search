import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { EngineBand } from '@/features/site/components/campaign/EngineBand'
import { FannedShots } from '@/features/site/components/campaign/FannedShots'
import { ProductTour } from '@/features/site/components/campaign/ProductTour'
import { UseHero } from '@/features/site/components/campaign/UseHero'
import { TOUR_STEPS } from '@/features/site/components/campaign/tour-content'
import { CAMPAIGN_ENGINES } from '@/features/site/components/campaign/content'
import { USE_FAN_HEADING } from '@/features/site/components/campaign/use-content'
import { engineNamed } from '@/features/site/components/home/engines'

/** The href of the link whose text is `label`. */
function hrefOf(html: string, label: string): string | undefined {
  return html.match(new RegExp(`<a[^>]*href="([^"]*)"[^>]*>${label}`))?.[1]
}

describe('UseHero', () => {
  const html = renderToStaticMarkup(<UseHero />)

  it('puts the headline on the photo card', () => {
    expect(html).toContain('<h1')
    expect(html).toContain('Your GEO agent for AI search')
    expect(html).toContain('You approve every fix')
    expect(html).toMatch(/<img[^>]*alt=""/)
  })

  it('runs the photo the full width of the screen, not inside the content column', () => {
    expect(html).not.toContain('max-w-6xl')
    expect(html).toContain('px-3')
  })

  it('fills the screen height under the header, with a small corner radius', () => {
    expect(html).toContain('min-h-[max(460px,calc(100svh-7rem))]')
    expect(html).toContain('rounded-xl')
    expect(html).not.toContain('rounded-2xl')
  })

  it('offers the free score and a demo', () => {
    expect(hrefOf(html, 'Get my free score')).toBe('/tools/url-analyzer')
    expect(hrefOf(html, 'Book a demo')).toBe('/contact-sales')
  })
})

describe('EngineBand', () => {
  const html = renderToStaticMarkup(<EngineBand />)

  it('says four engines are tracked', () => {
    expect(html).toContain('Tracks 4 AI engines')
    expect(html).not.toContain('Tracks 8')
  })

  it('shows the four engine logos with their names, and no others', () => {
    for (const name of CAMPAIGN_ENGINES) {
      expect(html).toContain(name)
      expect(html).toContain(engineNamed(name)?.logo ?? 'missing-logo')
    }
    expect((html.match(/<img/g) ?? []).length).toBe(4)
    expect(html).not.toContain('Grok')
  })
})

describe('FannedShots', () => {
  const html = renderToStaticMarkup(<FannedShots />)

  it('has the statement over three overlapping screenshots', () => {
    expect(html).toContain(USE_FAN_HEADING)
    expect((html.match(/<img/g) ?? []).length).toBe(3)
  })
})

describe('ProductTour', () => {
  const html = renderToStaticMarkup(<ProductTour />)

  it('keeps one tab per product area, over a photo', () => {
    for (const step of TOUR_STEPS) expect(html).toContain(step.label)
    expect(html).toMatch(/<img[^>]*alt=""/)
  })

  it('still says the figures are an example', () => {
    expect(html).toContain('Example workspace')
  })
})
