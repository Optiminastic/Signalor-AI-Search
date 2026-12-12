import { describe, expect, it } from 'vitest'

import { analyzerLink } from './analyzer-link'

describe('analyzerLink', () => {
  it('links to the analyzer with the site filled in', () => {
    expect(analyzerLink('  yourbrand.com ')).toEqual({
      href: '/tools/url-analyzer?url=yourbrand.com',
    })
  })

  it('keeps a scheme and path, encoded', () => {
    expect(analyzerLink('https://shop.example.co.uk/a?b=1')).toEqual({
      href: '/tools/url-analyzer?url=https%3A%2F%2Fshop.example.co.uk%2Fa%3Fb%3D1',
    })
  })

  it('asks for a website when the box is empty', () => {
    expect(analyzerLink('   ')).toEqual({ error: 'Enter your website to get a score.' })
  })

  it('rejects text that is not a website', () => {
    expect(analyzerLink('my brand')).toEqual({ error: 'Enter a website like yourbrand.com.' })
    expect(analyzerLink('javascript:alert(1)')).toEqual({
      error: 'Enter a website like yourbrand.com.',
    })
  })
})
