import { describe, expect, it } from 'vitest'

import { aiBotAccess } from './robots-ai-bots'

const access = (robots: string, bots: string[]) =>
  Object.fromEntries(aiBotAccess(robots, bots).map(b => [b.bot, b.allowed]))

describe('aiBotAccess', () => {
  it('reads a bot blocked by name', () => {
    expect(access('User-agent: GPTBot\nDisallow: /\n', ['GPTBot', 'ClaudeBot'])).toEqual({
      GPTBot: false,
      ClaudeBot: null,
    })
  })

  it('applies one rule to every user-agent in a group', () => {
    const robots = 'User-agent: GPTBot\nUser-agent: CCBot\nUser-agent: ClaudeBot\nDisallow: /\n'
    expect(access(robots, ['GPTBot', 'CCBot', 'ClaudeBot'])).toEqual({
      GPTBot: false,
      CCBot: false,
      ClaudeBot: false,
    })
  })

  it('falls back to a wildcard block for bots without their own group', () => {
    const robots = 'User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /\n'
    expect(access(robots, ['GPTBot', 'ClaudeBot'])).toEqual({ GPTBot: true, ClaudeBot: false })
  })

  it('treats a wildcard that only blocks some paths as default allow', () => {
    expect(access('User-agent: *\nDisallow: /admin\n', ['GPTBot'])).toEqual({ GPTBot: null })
  })

  it('lets Allow win over Disallow for the root', () => {
    expect(access('User-agent: GPTBot\nDisallow: /\nAllow: /\n', ['GPTBot'])).toEqual({
      GPTBot: true,
    })
  })

  it('treats an empty Disallow as allowed', () => {
    expect(access('User-agent: GPTBot\nDisallow:\n', ['GPTBot'])).toEqual({ GPTBot: true })
  })

  it('ignores comments, case and CRLF line endings', () => {
    const robots = '# AI\r\nuser-agent: gptbot # OpenAI\r\nDISALLOW: / \r\n'
    expect(access(robots, ['GPTBot'])).toEqual({ GPTBot: false })
  })

  it('starts a new group after rules', () => {
    const robots = 'User-agent: GPTBot\nDisallow: /\nUser-agent: ClaudeBot\nDisallow: /private\n'
    expect(access(robots, ['GPTBot', 'ClaudeBot'])).toEqual({ GPTBot: false, ClaudeBot: true })
  })
})
