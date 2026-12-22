/** Sample Shopping > Reviews for design previews (NEXT_PUBLIC_OVERVIEW_DEMO). */
import type { ReviewItem, Reviews } from '@/lib/api/reviews'

const review = (extra: Partial<ReviewItem>): ReviewItem => ({
  source: 'google',
  rating: 5,
  title: '',
  text: 'Comfortable from the first run and the grip on wet trails is excellent.',
  author: 'Sam P.',
  posted_at: '2026-11-28T10:00:00Z',
  replied: false,
  reply_excerpt: '',
  url: 'https://maps.google.com/',
  verified: null,
  needs_reply: false,
  ...extra,
})

const NEEDS = [
  review({
    rating: 1,
    text: 'Order arrived a week late and support never answered my emails.',
    author: 'Jo K.',
    posted_at: '2026-11-27T09:00:00Z',
    needs_reply: true,
  }),
  review({
    source: 'trustpilot',
    rating: 2,
    title: 'Sizing runs small',
    text: 'Had to return twice before I got the right size. Refund took ages.',
    author: 'Priya',
    posted_at: '2026-11-24T15:00:00Z',
    verified: true,
    needs_reply: true,
  }),
]

export const SAMPLE_REVIEWS: Reviews = {
  configured: true,
  last_refresh: { status: 'done', notes: [], created_at: '2026-11-30T08:00:00Z' },
  sources: [
    {
      kind: 'google',
      name: 'Acme Running',
      url: 'https://maps.google.com/',
      latest: {
        status: 'done',
        rating: 4.6,
        rating_change: 0.1,
        total_reviews: 214,
        fetched: 50,
        breakdown: { '5': 36, '4': 8, '3': 2, '2': 1, '1': 3 },
        reply_rate: 62,
        recent_avg: 4.4,
        highlights: [
          { feature: 'Comfort', assessment: 'positive', count: 14 },
          { feature: 'Delivery', assessment: 'negative', count: 5 },
          { feature: 'Sizing', assessment: 'negative', count: 3 },
        ],
        error: '',
        finished_at: '2026-11-30T08:06:00Z',
      },
      last_attempt: { status: 'done', error: '' },
      trend: [],
    },
    {
      kind: 'trustpilot',
      name: 'acme.co.uk',
      url: 'https://www.trustpilot.com/review/acme.co.uk',
      latest: {
        status: 'done',
        rating: 4.1,
        rating_change: -0.2,
        total_reviews: 87,
        fetched: 40,
        breakdown: { '5': 24, '4': 7, '3': 3, '2': 3, '1': 3 },
        reply_rate: 35,
        recent_avg: 3.9,
        highlights: [],
        error: '',
        finished_at: '2026-11-30T08:05:00Z',
      },
      last_attempt: { status: 'done', error: '' },
      trend: [],
    },
  ],
  needs_reply: NEEDS,
  recent: [
    review({ posted_at: '2026-11-29T10:00:00Z' }),
    ...NEEDS,
    review({
      source: 'trustpilot',
      rating: 4,
      title: 'Great value',
      text: 'Good shoes for the price, delivery was quick.',
      author: 'Lee',
      posted_at: '2026-11-22T10:00:00Z',
      replied: true,
      reply_excerpt: 'Thanks Lee!',
      verified: true,
    }),
  ],
  product_ratings: [
    {
      url: 'https://brand.co.uk/products/trail-runner-black',
      name: 'Trail Runner, black',
      rating: 4.4,
      reviews_count: 128,
    },
    {
      url: 'https://brand.co.uk/products/road-racer',
      name: 'Road Racer',
      rating: 4.7,
      reviews_count: 312,
    },
    {
      url: 'https://brand.co.uk/products/fell-pro',
      name: 'Fell Pro',
      rating: null,
      reviews_count: null,
    },
  ],
}
