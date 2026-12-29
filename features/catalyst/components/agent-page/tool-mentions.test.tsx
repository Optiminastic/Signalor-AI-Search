import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { splitMentions } from './tool-mentions'
import { ToolText } from './ToolText'

const named = (text: string): string[] =>
  splitMentions(text)
    .filter(part => part.logo)
    .map(part => part.text)

describe('splitMentions', () => {
  it('finds every product, the longest name first', () => {
    expect(named("Gmail isn't connected; use Google Docs, not Google.")).toEqual([
      'Gmail',
      'Google Docs',
      'Google',
    ])
    expect(named('Google Search Console, Hunter/Apollo and Shopify’s orders')).toEqual([
      'Google Search Console',
      'Hunter',
      'Shopify',
    ])
  })

  it('leaves ordinary words, longer words and addresses alone', () => {
    expect(named('a buffer of time, Slackbot, Notion.so, x.com/Notion, me@Gmail.com')).toEqual([])
  })

  it('never changes the text', () => {
    const text = 'Connect Gmail, then Buffer. Done.'
    const parts = splitMentions(text).map(part => part.text)
    expect(parts.join('')).toBe(text)
  })
})

describe('ToolText', () => {
  it('puts the logo beside the name and keeps other elements', () => {
    const html = renderToStaticMarkup(
      <ToolText>
        Connect Gmail <b>now</b>
      </ToolText>,
    )
    expect(html).toContain('src="/logos/gmail.svg"')
    expect(html).toContain('<b>now</b>')
  })
})
