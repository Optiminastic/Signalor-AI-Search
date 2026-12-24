import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { LandingHero } from '@/features/site/components/campaign/LandingHero'
import { LANDING_THEMES, landingTheme } from '@/features/site/components/campaign/theme-content'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

/** Google truncates longer titles and descriptions in results and ad previews. */
const MAX_TITLE_CHARS = 60
const MAX_DESCRIPTION_CHARS = 160

/** Everything a visitor can read on a theme's page, lower-cased. */
function copyOf(slug: string): string {
  const theme = landingTheme(slug)
  if (!theme) throw new Error(`no theme ${slug}`)
  const cards = theme.cards.flatMap(card => [card.title, card.text])
  const faq = theme.faq.flatMap(entry => [entry.question, entry.answer])
  return [theme.headline, theme.subline, theme.text, ...cards, ...faq].join(' ').toLowerCase()
}

describe('landing themes', () => {
  it('gives every theme its own address', () => {
    const slugs = LANDING_THEMES.map(theme => theme.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(landingTheme('nope')).toBeUndefined()
  })

  it('never lists one keyword on two pages', () => {
    const keywords = LANDING_THEMES.flatMap(theme => theme.keywords)
    expect(new Set(keywords).size).toBe(keywords.length)
  })

  it.each(LANDING_THEMES.map(theme => [theme.slug, theme] as const))(
    '%s keeps its title and description short enough to show in full',
    (_slug, theme) => {
      expect(theme.metaTitle.length).toBeLessThanOrEqual(MAX_TITLE_CHARS)
      expect(theme.metaDescription.length).toBeLessThanOrEqual(MAX_DESCRIPTION_CHARS)
    },
  )

  it('says plainly that it is not a link building agency', () => {
    const copy = copyOf('link-building')
    expect(copy).toContain('not a link building agency')
    expect(copy).toContain('no link building packages')
    expect(copy).toContain('never buy or sell links')
  })

  it('says plainly that it is software, not an AI SEO service', () => {
    expect(copyOf('ai-seo')).toContain('does not sell done-for-you ai seo services')
  })
})

describe('LandingHero', () => {
  const theme = LANDING_THEMES[0]
  const html = renderToStaticMarkup(
    <LandingHero
      headingId="h"
      eyebrow={theme.eyebrow}
      heading={theme.headline}
      subline={theme.subline}
      text={theme.text}
      photo={theme.photo}
      shot={theme.shot}
    />,
  )

  it('puts the theme headline in the one h1 and sends sign-ups to /sign-up', () => {
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain(theme.headline)
    expect(html).toMatch(/<a[^>]*href="\/sign-up"[^>]*>Create a free account/)
  })
})
