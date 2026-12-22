import { describe, expect, it } from 'vitest'

import { crawlerVerdicts } from './robots-ai-bots'

const one = (robots: string, bot: string) => crawlerVerdicts(robots, [bot])[0]!

describe('crawlerVerdicts', () => {
  it('blocks a bot named with Disallow: / and shows the rule', () => {
    expect(one('User-agent: GPTBot\nDisallow: /', 'GPTBot')).toEqual({
      bot: 'GPTBot',
      verdict: 'blocked',
      group: 'GPTBot',
      rule: 'Disallow: /',
      blockedPaths: [],
    })
  })

  it('falls back to the * group for bots without their own group', () => {
    const r = one('User-agent: *\nDisallow: /', 'ClaudeBot')
    expect([r.verdict, r.group, r.rule]).toEqual(['blocked', '*', 'Disallow: /'])
  })

  it("follows the bot's own group over *, even when * blocks everything", () => {
    const robots = 'User-agent: *\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /'
    const r = one(robots, 'OAI-SearchBot')
    expect([r.verdict, r.group, r.rule]).toEqual(['allowed', 'OAI-SearchBot', 'Allow: /'])
  })

  it('is case-insensitive about bot names and shares rules across stacked User-agent lines', () => {
    const robots = 'User-agent: gptbot\nUser-agent: ClaudeBot\nDisallow: /'
    expect(crawlerVerdicts(robots, ['GPTBot', 'ClaudeBot']).map(r => r.verdict)).toEqual([
      'blocked',
      'blocked',
    ])
  })

  it('reports partial access when only some paths are blocked', () => {
    const r = one('User-agent: *\nDisallow: /admin/\nDisallow: /cart', 'PerplexityBot')
    expect([r.verdict, r.blockedPaths]).toEqual(['partial', ['/admin/', '/cart']])
  })

  it('treats an empty Disallow and an empty file as allowed with no rule', () => {
    expect(one('User-agent: *\nDisallow:', 'Bingbot')).toMatchObject({
      verdict: 'allowed',
      rule: null,
    })
    expect(one('', 'Bingbot')).toMatchObject({ verdict: 'allowed', group: null, rule: null })
  })

  it('lets Allow: / win over Disallow: / in the same group', () => {
    expect(one('User-agent: CCBot\nDisallow: /\nAllow: /', 'CCBot').verdict).toBe('allowed')
  })

  it('ignores comments', () => {
    expect(one('User-agent: GPTBot # training\nDisallow: / # no thanks', 'GPTBot').verdict).toBe(
      'blocked',
    )
  })
})
