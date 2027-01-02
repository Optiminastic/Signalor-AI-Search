import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AiBotsList } from '@/features/catalyst/components/crawlers/AiBotsList'

import { codeNote, isAboutBots, readyCode } from './ready-code'
import { ReadyCode } from './ReadyCode'

const brand = { name: 'Acme', url: 'https://acme.co/in/shop?x=1' }
const codeFor = (kind: string, platform: string, over = brand): string =>
  readyCode(`sa:${kind}`, over).find(o => o.platform === platform)?.code ?? ''

/** The JSON inside the first script tag. */
const jsonIn = (html: string): unknown =>
  JSON.parse(
    /<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/.exec(html)?.[1] ?? 'null',
  )

describe('readyCode', () => {
  it("fills in the brand's name and home address", () => {
    const expected = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Acme',
      url: 'https://acme.co/',
    }
    for (const platform of ['html', 'wordpress', 'shopify']) {
      expect(jsonIn(codeFor('website_markup_missing', platform))).toEqual(expected)
    }
    expect(codeFor('website_markup_missing', 'nextjs')).toContain('"name": "Acme"')
  })

  it('never lets a name close the script tag', () => {
    const evil = { ...brand, name: '</script><b>"\'' }
    const html = codeFor('website_markup_missing', 'html', evil)
    expect(html.match(/<\/script>/g)).toHaveLength(1)
    expect(jsonIn(html)).toMatchObject({ name: evil.name })
    expect(codeFor('website_markup_missing', 'nextjs', evil)).toContain(
      String.raw`JSON.stringify(jsonLd).replace(/</g, '\\u003c')`,
    )
  })

  it('leaves what we do not know for the owner, and says so', () => {
    const code = codeFor('contact_details_markup', 'html')
    expect(code).toContain('YOUR-PHONE-NUMBER')
    expect(codeNote('sa:contact_details_markup', code)).toContain('CAPITALS')
    expect(codeNote('sa:website_markup_missing', codeFor('website_markup_missing', 'html'))).toBe(
      '',
    )
  })

  it('has robots lines for the AI bots and headers for each server', () => {
    expect(codeFor('ai_bots_not_allowed', 'robots')).toMatch(/User-agent: GPTBot[\s\S]*Allow: \/$/)
    expect(codeFor('security_headers', 'nginx')).toContain(
      'add_header X-Content-Type-Options "nosniff" always;',
    )
  })

  it('has nothing for other findings or a brand we cannot name', () => {
    expect(readyCode('sa:http4xx', brand)).toEqual([])
    expect(readyCode('sa:constructor', brand)).toEqual([])
    expect(readyCode('', brand)).toEqual([])
    expect(readyCode('sa:website_markup_missing', { name: '', url: '' })).toEqual([])
  })
})

describe('isAboutBots', () => {
  it('knows the new code and the older ones named after a firewall', () => {
    expect(isAboutBots('sa:ai_bots_blocked')).toBe(true)
    expect(isAboutBots('sa:geo:akamai-blocks-ai-crawlers-gptbot-oai-sea')).toBe(true)
    expect(isAboutBots('sa:title_missing')).toBe(false)
  })
})

describe('on the page', () => {
  it('offers each platform, a copy button and a place to test the code', () => {
    const code = 'sa:website_markup_missing'
    const html = renderToStaticMarkup(
      <ReadyCode findingCode={code} options={readyCode(code, brand)} />,
    )
    for (const text of ['HTML', 'Next.js', 'WordPress', 'Shopify', 'Copy code', 'schema.org']) {
      expect(html).toContain(text)
    }
  })

  it('shows the answer a bot got only where asked', () => {
    const bots = [
      {
        bot: 'GPTBot',
        engine: 'ChatGPT',
        access: 'challenge' as const,
        status: 403,
        allowed: true,
      },
    ]
    expect(renderToStaticMarkup(<AiBotsList bots={bots} showStatus />)).toContain('HTTP 403')
    expect(renderToStaticMarkup(<AiBotsList bots={bots} />)).not.toContain('HTTP')
    const unclear = [{ ...bots[0], access: 'unknown' as const }]
    expect(renderToStaticMarkup(<AiBotsList bots={unclear} showStatus />)).not.toContain('HTTP')
  })
})
