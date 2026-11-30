/** Sample Shopping > Insights for design previews (NEXT_PUBLIC_OVERVIEW_DEMO). */
import type { Sales } from '@/lib/api/signals'

export const SAMPLE_SALES: Sales = {
  currency: 'GBP',
  days: 30,
  totals: {
    visits: 2298,
    carts: 214,
    checkouts: 118,
    orders: 61,
    revenue: 6942,
    conversion_rate: 2.7,
    verified_orders: 48,
    verified_revenue: 5480,
  },
  funnel: [
    { step: 'Visits', visits: 2298 },
    { step: 'Add to cart', visits: 214, rate: 9.3 },
    { step: 'Checkout', visits: 118, rate: 55.1 },
    { step: 'Order', visits: 61, rate: 51.7 },
  ],
  by_source: [
    { source: 'ai', detail: 'ChatGPT', visits: 610, orders: 21, revenue: 2410 },
    { source: 'placement', detail: 'runnersdigest.co.uk', visits: 388, orders: 14, revenue: 1638 },
    { source: 'ai', detail: 'Perplexity', visits: 380, orders: 11, revenue: 1206 },
    { source: 'backlink', detail: 'healthyfeetblog.com', visits: 171, orders: 4, revenue: 476 },
    { source: 'search', detail: 'google.com', visits: 520, orders: 6, revenue: 702 },
    { source: 'ai', detail: 'Gemini', visits: 170, orders: 3, revenue: 296 },
    { source: 'direct', detail: '', visits: 59, orders: 2, revenue: 214 },
  ],
  top_actions: [
    {
      action_id: 'act-1',
      title: 'Best trail running shoes for wet UK winters',
      orders: 14,
      revenue: 1638,
    },
    {
      action_id: 'act-3',
      title: 'How to choose a running shoe for flat feet',
      orders: 4,
      revenue: 476,
    },
    {
      action_id: 'act-6',
      title: 'Listed in "Top 10 UK running brands" roundup',
      orders: 2,
      revenue: 214,
    },
  ],
  other_currency_orders: 0,
}
