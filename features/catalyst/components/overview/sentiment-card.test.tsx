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
    expect(html).toContain('/100')
    expect(html).toContain(`stroke="${TONE_COLOR.positive}"`)
    expect(html).toContain('+5 pts')
  })

  it('splits the answers that name you into positive, neutral and negative', () => {
    expect(html).toContain('65%')
    expect(html).toContain('Positive · 31')
    expect(html).toContain('Negative · 4')
  })

  it('shows the tone per engine with a label, not colour alone', () => {
    expect(html).toContain('Perplexity: 75% positive, 0% negative')
  })

  it('shows an empty state before AI names you', () => {
    const empty = renderToStaticMarkup(
      <SentimentCard
        sentiment={{
          breakdown: { overall: { positive: 0, neutral: 0, negative: 0, total: 0 }, byEngine: [] },
          score: null,
          previous: null,
          isLoading: false,
          isError: false,
        }}
      />,
    )
    expect(empty).toContain('No sentiment yet')
  })
})
