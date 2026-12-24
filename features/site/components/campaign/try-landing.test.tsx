import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { HowItWorks } from '@/features/site/components/campaign/HowItWorks'
import { ShotFrame } from '@/features/site/components/campaign/ShotFrame'
import { SignalsBand } from '@/features/site/components/campaign/SignalsBand'
import { TryHero } from '@/features/site/components/campaign/TryHero'
import { SIGNAL_CARDS } from '@/features/site/components/campaign/content'
import { TRY_HERO_ENGINES, TRY_STEPS } from '@/features/site/components/campaign/try-content'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

/** The href of the link whose text is `label`. */
function hrefOf(html: string, label: string): string | undefined {
  return html.match(new RegExp(`<a[^>]*href="([^"]*)"[^>]*>${label}`))?.[1]
}

describe('TryHero', () => {
  const html = renderToStaticMarkup(<TryHero />)

  it('has the headline, a sign-up button and the demo link', () => {
    expect(html).toContain('Rank your brand')
    expect(html).toContain('No. 1 on')
    expect(html).toContain('the internet')
    expect(html).toContain('Enroll in the world&#x27;s most powerful SEO agent.')
    expect(hrefOf(html, 'Create a free account')).toBe('/sign-up')
    expect(hrefOf(html, 'Book a demo')).toBe('/contact-sales')
  })

  it('no longer asks for a website or offers the free score', () => {
    expect(html).not.toContain('<input')
    expect(html).not.toContain('<form')
    expect(html).not.toMatch(/free score/i)
    expect(html).not.toContain('/tools/url-analyzer')
  })

  it('names all four engines with their logos, not just ChatGPT', () => {
    for (const name of TRY_HERO_ENGINES) expect(html).toContain(name)
    for (const logo of ['chatgpt', 'perplexity', 'claude', 'gemini'])
      expect(html).toContain(`/logos/${logo}.svg`)
  })

  it('says what happens after signing up', () => {
    expect(html).toContain('Sign up, add your website')
    expect(html).not.toContain('No account required')
  })

  it('shows the product on a photo', () => {
    expect(html).toMatch(/<img[^>]*alt="[^"]*Signalor[^"]*"/)
  })
})

describe('ShotFrame', () => {
  it('puts the product screenshot on a decorative photo', () => {
    const html = renderToStaticMarkup(
      <ShotFrame photo="/home/answer-meadow.jpg" shot="/hero.png" shotAlt="The overview" />,
    )
    expect(html).toContain('alt="The overview"')
    expect(html).toMatch(/<img[^>]*alt=""/)
  })
})

describe('SignalsBand', () => {
  const html = renderToStaticMarkup(<SignalsBand />)

  it('shows each of the three signals with a real product screenshot', () => {
    for (const card of SIGNAL_CARDS) expect(html).toContain(card.title)
    expect((html.match(/<img/g) ?? []).length).toBe(SIGNAL_CARDS.length)
  })

  it('leads with the buyers-ask-AI line', () => {
    expect(html).toContain('Your buyers ask AI before they ask you')
  })
})

describe('HowItWorks', () => {
  const html = renderToStaticMarkup(<HowItWorks />)

  it('walks through three numbered steps', () => {
    expect(TRY_STEPS).toHaveLength(3)
    TRY_STEPS.forEach((step, i) => {
      expect(html).toContain(`Step ${i + 1}`)
      expect(html).toContain(step.title)
    })
  })

  it('starts with creating an account and ends on the sign-up button', () => {
    expect(TRY_STEPS[0]?.title).toContain('Create your account')
    expect(hrefOf(html, 'Create a free account')).toBe('/sign-up')
    expect(html.indexOf('Step 3')).toBeLessThan(html.indexOf('Create a free account'))
  })
})
