import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { GetHero } from './GetHero'

/** The href of the link whose text is `label`. */
function hrefOf(html: string, label: string): string | undefined {
  return html.match(new RegExp(`<a[^>]*href="([^"]*)"[^>]*>${label}</a>`))?.[1]
}

describe('GetHero links', () => {
  const html = renderToStaticMarkup(<GetHero />)

  it('offers pricing beside sign-up, and no free-score page', () => {
    expect(hrefOf(html, 'See pricing')).toBe('/pricing')
    expect(html).not.toContain('href="/try"')
  })

  it('still sends "Get signalor.ai" straight to sign up', () => {
    expect(hrefOf(html, 'Get signalor.ai')).toBe('/sign-up')
  })
})
