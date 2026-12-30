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

  it('puts the headline over the product, with no photo', () => {
    expect(html).toContain('<h1')
    expect(html).toContain('Rank your brand No.\u00a01 on the internet')
    expect(html).toContain('Enroll in the world&#x27;s most powerful SEO agent.')
    expect(html).toContain('signalor.ai Agent')
    expect(html).not.toContain('/home/')
  })

  it('shows the site, the Agent and the fixes, each marked as an example', () => {
    expect(html).toContain('Your website')
    expect(html).toContain('GEO pillars')
    expect(html.match(/>Example</g)).toHaveLength(3)
  })

  it('offers only sign-up, not a demo or the free score', () => {
    expect(hrefOf(html, 'Create a free account')).toBe('/sign-up')
    expect(html).not.toContain('/tools/url-analyzer')
    expect(html).not.toMatch(/free score/i)
    expect(html).not.toContain('Book a demo')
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

  it('has the statement over three overlapping pieces of the product', () => {
    expect(html).toContain(USE_FAN_HEADING)
    expect(html.match(/role="img" aria-label=/g)?.length).toBeGreaterThanOrEqual(3)
    expect(html.match(/>Example</g)).toHaveLength(3)
  })
})

describe('ProductTour', () => {
  const html = renderToStaticMarkup(<ProductTour />)

  it('keeps one tab per product area, with no photo', () => {
    for (const step of TOUR_STEPS) expect(html).toContain(step.label)
    expect(html).not.toContain('<img')
  })

  it('still says the figures are an example', () => {
    expect(html).toContain('Example workspace')
  })
})
