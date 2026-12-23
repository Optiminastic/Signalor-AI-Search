import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { GetHero } from './GetHero'

/** The href of the link whose text is `label`. */
function hrefOf(html: string, label: string): string | undefined {
  return html.match(new RegExp(`<a[^>]*href="([^"]*)"[^>]*>${label}</a>`))?.[1]
}

describe('GetHero links', () => {
  const html = renderToStaticMarkup(<GetHero />)

  it('sends "Try for free" to the /try page, where signing up comes next', () => {
    expect(hrefOf(html, 'Try for free')).toBe('/try')
  })

  it('still sends "Get signalor.ai" straight to sign up', () => {
    expect(hrefOf(html, 'Get signalor.ai')).toBe('/sign-up')
  })
})
