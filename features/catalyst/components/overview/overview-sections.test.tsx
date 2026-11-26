import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AnswerProgress, namedShade } from '@/features/catalyst/components/overview/AnswerProgress'
import { PromptList, strengthOf } from '@/features/catalyst/components/overview/PromptList'
import type { PromptEntry } from '@/features/catalyst/overview-prompts'

const entry = (id: number, visibility: number): PromptEntry => ({
  id,
  prompt: `prompt ${id}`,
  visibility,
  avgPosition: visibility > 0 ? 2 : null,
  hits: [],
})

describe('AnswerProgress', () => {
  const bars = [
    { key: '1', prompt: 'best tool', engine: 'chatgpt', named: true },
    { key: '2', prompt: 'best tool', engine: 'claude', named: true },
    { key: '3', prompt: 'other', engine: 'chatgpt', named: false },
    { key: '4', prompt: 'other', engine: 'claude', named: false },
  ]

  it('fills named answers in teal and pins the share at the boundary', () => {
    const html = renderToStaticMarkup(<AnswerProgress bars={bars} />)
    expect(html).toContain('50% of answers name you')
    expect(html).toContain('left:50%')
    expect(html).toContain(`background-color:${namedShade(1, 2)}`)
    expect(html).toContain('2 of 4 AI answers')
  })

  it('shades named answers from light to deep teal', () => {
    expect(namedShade(0, 3)).toBe('rgb(127,216,234)')
    expect(namedShade(2, 3)).toBe('rgb(10,143,176)')
  })
})

describe('strengthOf', () => {
  it('sorts prompts into strong, partial and not named', () => {
    expect([strengthOf(80), strengthOf(60), strengthOf(20), strengthOf(0)]).toEqual([
      'strong',
      'strong',
      'partial',
      'missing',
    ])
  })
})

describe('PromptList', () => {
  it('lists at least five prompts with engine logos, visibility and position', () => {
    const prompts = [1, 2, 3, 4, 5, 6].map(id => ({
      ...entry(id, 100 - id * 10),
      hits: ['named', 'missed'] as const,
    }))
    const html = renderToStaticMarkup(
      <PromptList
        prompts={prompts.map(p => ({ ...p, hits: [...p.hits] }))}
        engines={['chatgpt', 'claude']}
      />,
    )
    expect(html.match(/<li class=/g)).toHaveLength(5)
    expect(html).toContain('prompt 1')
    expect(html).not.toContain('prompt 6')
    expect(html).toContain('ChatGPT named you')
    expect(html).toContain('Claude did not name you')
    expect(html).toContain('#2.0')
  })
})
