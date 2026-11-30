import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ReviewList } from '@/features/catalyst/components/shopping/reviews/ReviewList'
import { ReviewsCard } from '@/features/catalyst/components/shopping/reviews/ReviewsCard'
import { ReviewsSummaryStrip } from '@/features/catalyst/components/shopping/reviews/ReviewsSummaryStrip'
import { SourceCard } from '@/features/catalyst/components/shopping/reviews/SourceCard'
import { SAMPLE_REVIEWS } from '@/features/catalyst/signals/reviews-sample'
import {
  missingReason,
  ratingChange,
  ratingText,
  sourceOf,
  starRows,
} from '@/features/catalyst/signals/reviews-view-model'
import { reviewsSchema, type Reviews } from '@/lib/api/reviews'

describe('reviews view model', () => {
  it('never shows a missing rating as 0', () => {
    expect(ratingText(null)).toBe('-')
    expect(ratingText(4.56)).toBe('4.6')
  })

  it('describes the change, hidden with no earlier refresh', () => {
    expect(ratingChange(0.1)).toBe('+0.1 since last check')
    expect(ratingChange(-0.2)).toBe('-0.2 since last check')
    expect(ratingChange(null)).toBeNull()
  })

  it('star rows are 5 to 1 with shares', () => {
    const rows = starRows({ '5': 3, '1': 1 })
    expect(rows.map(r => r.stars)).toEqual(['5', '4', '3', '2', '1'])
    expect(rows[0]).toMatchObject({ count: 3, share: 75 })
  })

  it('explains a missing Google listing from the refresh notes', () => {
    const data: Reviews = {
      ...SAMPLE_REVIEWS,
      sources: [],
      last_refresh: {
        status: 'done',
        notes: ['No Google Business listing found for your domain.'],
        created_at: '2026-11-30T08:00:00Z',
      },
    }
    expect(missingReason(data, 'google')).toBe('No Google Business listing found for your domain.')
    expect(missingReason(data, 'trustpilot')).toBe('No Trustpilot reviews yet.')
  })
})

describe('reviews components', () => {
  it('summary shows both ratings, replies needed and reply rate', () => {
    const html = renderToStaticMarkup(<ReviewsSummaryStrip data={SAMPLE_REVIEWS} />)
    expect(html).toContain('4.6')
    expect(html).toContain('4.1')
    expect(html).toContain('49%')
  })

  it('source card shows rating, breakdown and highlights, or why it is missing', () => {
    const html = renderToStaticMarkup(
      <SourceCard kind="google" source={sourceOf(SAMPLE_REVIEWS, 'google')} missing="" />,
    )
    expect(html).toContain('214 reviews')
    expect(html).toContain('Delivery · 5')
    const missing = renderToStaticMarkup(
      <SourceCard kind="trustpilot" source={undefined} missing="No Trustpilot reviews yet." />,
    )
    expect(missing).toContain('No Trustpilot reviews yet.')
  })

  it('a source with no reviews says so instead of zeros (real case: no Trustpilot page)', () => {
    const google = sourceOf(SAMPLE_REVIEWS, 'google')
    if (!google?.latest) throw new Error('sample needs a google source')
    const empty = {
      ...google,
      kind: 'trustpilot' as const,
      latest: { ...google.latest, rating: null, total_reviews: null, fetched: 0, breakdown: {} },
    }
    const html = renderToStaticMarkup(
      <SourceCard kind="trustpilot" source={empty} missing="No Trustpilot reviews yet." />,
    )
    expect(html).toContain('No Trustpilot reviews yet.')
    expect(html).not.toContain('/ 5')
  })

  it('opens on reviews needing a reply', () => {
    const html = renderToStaticMarkup(<ReviewsCard data={SAMPLE_REVIEWS} />)
    expect(html).toContain('support never answered')
    expect(html).toContain('Reply on Google')
  })

  it('review text renders as text, never HTML', () => {
    const html = renderToStaticMarkup(
      <ReviewList
        reviews={[{ ...SAMPLE_REVIEWS.recent[0], text: '<img src=x onerror=alert(1)>' }]}
        empty=""
      />,
    )
    expect(html).not.toContain('<img')
  })

  it('parses a payload before the first refresh', () => {
    const parsed = reviewsSchema.parse({ configured: true, last_refresh: null })
    expect(parsed.sources).toEqual([])
  })
})
