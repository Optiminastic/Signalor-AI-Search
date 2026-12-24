import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { EngineBand } from '@/features/site/components/campaign/EngineBand'
import { FannedShots } from '@/features/site/components/campaign/FannedShots'
import { ProductTour } from '@/features/site/components/campaign/ProductTour'
import { UseHero } from '@/features/site/components/campaign/UseHero'
import { TOUR_STEPS } from '@/features/site/components/campaign/tour-content'
import { USE_FAN_HEADING } from '@/features/site/components/campaign/use-content'
import { ENGINES } from '@/features/site/components/home/engines'

/** The href of the link whose text is `label`. */
function hrefOf(html: string, label: string): string | undefined {
  return html.match(new RegExp(`<a[^>]*href="([^"]*)"[^>]*>${label}`))?.[1]
}

describe('UseHero', () => {
  const html = renderToStaticMarkup(<UseHero />)

  it('puts the headline on the photo card', () => {
    expect(html).toContain('<h1')
    expect(html).toContain('Rank your brand No.\u00a01 on the internet')
    expect(html).toContain('Enroll in the world&#x27;s most powerful SEO agent.')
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

  it('offers sign-up and a demo, not the free score', () => {
    expect(hrefOf(html, 'Create a free account')).toBe('/sign-up')
    expect(html).not.toContain('/tools/url-analyzer')
    expect(html).not.toMatch(/free score/i)
    expect(hrefOf(html, 'Book a demo')).toBe('/contact-sales')
  })
})

describe('EngineBand', () => {
  const html = renderToStaticMarkup(<EngineBand />)

  it('names how many engines are tracked, from the real list', () => {
    expect(html).toContain(`Tracks ${ENGINES.length} AI engines`)
  })

  it('shows every engine logo with its name', () => {
    for (const engine of ENGINES) {
      expect(html).toContain(engine.name)
      expect(html).toContain('<img')
    }
    expect((html.match(/<img/g) ?? []).length).toBe(ENGINES.length)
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
