import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { SentimentCard, TONE_COLOR } from '@/features/catalyst/components/overview/SentimentCard'
import { DEMO_SENTIMENT } from '@/features/catalyst/overview-demo-sections'

describe('SentimentCard', () => {
  const html = renderToStaticMarkup(
    <SentimentCard
      sentiment={{
        breakdown: DEMO_SENTIMENT,
        score: 74,
        previous: 69,
        isLoading: false,
        isError: false,
      }}
    />,
  )

  it('shows the score on a gauge coloured by its band, with the change', () => {
    expect(html).toContain('74')
    expect(html).toContain('stroke-dasharray="87 100"') // -100..100 mapped onto the ring
    expect(html).toContain(`stroke="${TONE_COLOR.positive}"`)
    expect(html).toContain('+5 pts')
  })

  it('splits the answers that name you into the four tones, in order', () => {
    expect(html).toContain('65%')
    expect(html).toContain('31 responses')
    const at = ['>Not Identified<', '>Neutral<', '>Negative<', '>Positive<'].map(t =>
      html.indexOf(t),
    )
    expect(at.every(i => i > 0)).toBe(true)
    expect(at).toEqual([...at].sort((a, b) => a - b))
  })

  it('shows the tone per engine with a label, not colour alone', () => {
    expect(html).toContain('Perplexity: 0% Not Identified, 25% Neutral, 0% Negative, 75% Positive')
  })

  it('shows an empty state before AI names you', () => {
    const empty = renderToStaticMarkup(
      <SentimentCard
        sentiment={{
          breakdown: {
            overall: { notIdentified: 0, neutral: 0, negative: 0, positive: 0, total: 0 },
            byEngine: [],
          },
          score: null,
          previous: null,
          isLoading: false,
          isError: false,
        }}
      />,
    )
    expect(empty).toContain('No AI sentiment yet')
  })

  it('shows a neutral 0 when answers exist but none names you', () => {
    const unmentioned = renderToStaticMarkup(
      <SentimentCard
        sentiment={{
          breakdown: {
            overall: { notIdentified: 0, neutral: 0, negative: 0, positive: 0, total: 0 },
            byEngine: [],
          },
          score: 0,
          previous: null,
          isLoading: false,
          isError: false,
        }}
      />,
    )
    expect(unmentioned).not.toContain('No AI sentiment yet')
    expect(unmentioned).toContain('stroke-dasharray="50 100"') // 0 sits mid-ring
    expect(unmentioned).toContain('Neutral')
    // grey like a neutral answer, never the red of a negative score
    expect(unmentioned).toContain(`stroke="${TONE_COLOR.neutral}"`)
    expect(unmentioned).not.toContain(`stroke="${TONE_COLOR.negative}"`)
    expect(unmentioned).toContain('No response names you yet')
  })

  it('stays grey when no answer has a readable tone', () => {
    const unread = renderToStaticMarkup(
      <SentimentCard
        sentiment={{
          breakdown: {
            overall: { notIdentified: 3, neutral: 0, negative: 0, positive: 0, total: 3 },
            byEngine: [],
          },
          score: 0,
          previous: null,
          isLoading: false,
          isError: false,
        }}
      />,
    )
    expect(unread).toContain(`stroke="${TONE_COLOR.neutral}"`)
    expect(unread).not.toContain('No response names you yet')
  })

  it('still reads a real score of 0 as negative when answers name you', () => {
    const allNegative = renderToStaticMarkup(
      <SentimentCard
        sentiment={{
          breakdown: {
            overall: { notIdentified: 0, neutral: 0, negative: 3, positive: 0, total: 3 },
            byEngine: [],
          },
          score: 0,
          previous: null,
          isLoading: false,
          isError: false,
        }}
      />,
    )
    expect(allNegative).toContain(`stroke="${TONE_COLOR.negative}"`)
    expect(allNegative).not.toContain('No response names you yet')
  })
})
