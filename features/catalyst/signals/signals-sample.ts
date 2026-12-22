/**
 * Sample actions for the Outcomes tab until the action-ledger API exists
 * (Signals epic, Feature 2). Dates are UTC ISO strings.
 */
import type {
  AiVisits,
  SignalAction,
  StageEvent,
  StageKey,
  Traffic,
  WindowRow,
} from '@/features/catalyst/signals/signals-types'

const day = (d: string): string => `${d}T00:00:00.000Z`

function stages(events: Partial<Record<StageKey, [string, string?]>>): StageEvent[] {
  const keys: StageKey[] = ['live', 'crawled', 'indexed', 'cited']
  return keys.map(key => {
    const e = events[key]
    return { key, at: e ? day(e[0]) : null, detail: e?.[1] }
  })
}

/** A window row; null after values mean the window hasn't passed. */
function row(signal: string, baseline: number | null, after: (number | null)[]): WindowRow {
  const [w7 = null, w14 = null, w30 = null, w90 = null] = after
  return { signal, baseline, after: { 7: w7, 14: w14, 30: w30, 90: w90 } }
}

/** [clicks, visits, add to cart, orders, revenue]; null = not measured. */
function traffic(values: (number | null)[]): Traffic {
  const [clicks = null, visits = null, carts = null, orders = null, revenue = null] = values
  return { clicks, visits, carts, orders, revenue }
}

export const SAMPLE_ACTIONS: SignalAction[] = [
  {
    id: 'tracker-1',
    kind: 'technical_fix',
    title: 'Install Signalor visit tracking',
    targetUrl: '/',
    actor: 'client',
    at: day('2026-11-26'),
    stages: stages({}),
    traffic: traffic([]),
    result: 'waiting',
    why: 'Add the tracker to your site (the card above) to start measuring visits.',
    citations: [],
    windows: [],
  },
  {
    id: 'act-1',
    kind: 'satellite_article',
    title: 'Best trail running shoes for wet UK winters',
    targetUrl: '/collections/trail',
    placedOn: 'runnersdigest.co.uk',
    actor: 'signalor',
    at: day('2026-10-28'),
    stages: stages({
      live: ['2026-10-28'],
      crawled: ['2026-10-30', 'GPTBot'],
      indexed: ['2026-11-02'],
      cited: ['2026-11-12', 'ChatGPT, 2 prompts'],
    }),
    traffic: traffic([412, 388, 41, 14, 1638]),
    result: 'direct',
    why: 'All 388 visits arrived through the tagged link in this article, and 14 of those visits ended in an order.',
    citations: [
      { prompt: 'best trail running shoes uk', engine: 'ChatGPT', at: day('2026-11-12') },
      { prompt: 'waterproof trail shoes for winter', engine: 'ChatGPT', at: day('2026-11-19') },
    ],
    windows: [
      row('Visits to /collections/trail', 120, [190, 260, 388, null]),
      row('AI citations', 0, [0, 1, 2, null]),
      row('Orders', 3, [6, 9, 14, null]),
    ],
  },
  {
    id: 'act-2',
    kind: 'schema_fix',
    title: 'Product + FAQPage schema on top 20 product pages',
    targetUrl: '/products/*',
    actor: 'signalor',
    at: day('2026-10-21'),
    stages: stages({
      live: ['2026-10-22', 'PR #41 merged'],
      crawled: ['2026-10-24', 'OAI-SearchBot'],
      indexed: ['2026-10-26'],
      cited: ['2026-11-05', 'Perplexity, 3 prompts'],
    }),
    traffic: traffic([null, 236, 22, 7, 812]),
    result: 'likely',
    why: 'AI-referred visits to these pages rose 2.4x after the expected 14-day lag, and no other action touched them in that window.',
    citations: [
      { prompt: 'running shoe size guide', engine: 'Perplexity', at: day('2026-11-05') },
      { prompt: 'best cushioned running shoes', engine: 'Perplexity', at: day('2026-11-11') },
      { prompt: 'trail vs road running shoes', engine: 'Perplexity', at: day('2026-11-20') },
    ],
    windows: [
      row('AI-referred visits', 98, [104, 151, 236, null]),
      row('AI citations', 1, [1, 3, 4, null]),
      row('Orders', 3, [3, 5, 7, null]),
    ],
  },
  {
    id: 'act-3',
    kind: 'guest_post',
    title: 'How to choose a running shoe for flat feet',
    targetUrl: '/guides/flat-feet',
    placedOn: 'healthyfeetblog.com',
    actor: 'signalor',
    at: day('2026-11-04'),
    stages: stages({
      live: ['2026-11-04'],
      crawled: ['2026-11-06', 'ClaudeBot'],
      indexed: ['2026-11-09'],
    }),
    traffic: traffic([186, 171, 15, 4, 476]),
    result: 'direct',
    why: 'Visits and orders came through the tagged link in the guest post.',
    citations: [],
    windows: [
      row('Visits to /guides/flat-feet', 40, [92, 171, null, null]),
      row('Orders', 0, [2, 4, null, null]),
    ],
  },
  {
    id: 'act-4',
    kind: 'content',
    title: '40-60 word answer blocks on the 5 top guides',
    targetUrl: '/guides',
    actor: 'signalor',
    at: day('2026-10-30'),
    stages: stages({
      live: ['2026-10-30'],
      crawled: ['2026-11-01', 'PerplexityBot'],
      cited: ['2026-11-14', 'Gemini, 1 prompt'],
    }),
    traffic: traffic([null, 164, 9, 3, 297]),
    result: 'mixed',
    why: 'Visits rose, but the guest post linking to /guides/flat-feet went live in the same window, so the credit is shared.',
    citations: [{ prompt: 'how to choose running shoes', engine: 'Gemini', at: day('2026-11-14') }],
    windows: [
      row('AI-referred visits', 71, [80, 122, 164, null]),
      row('AI citations', 0, [0, 1, 1, null]),
    ],
  },
  {
    id: 'act-5',
    kind: 'technical_fix',
    title: 'Allow GPTBot and ClaudeBot in robots.txt',
    targetUrl: '/robots.txt',
    actor: 'signalor',
    at: day('2026-10-14'),
    stages: stages({
      live: ['2026-10-14'],
      crawled: ['2026-10-15', 'GPTBot, ClaudeBot'],
      indexed: ['2026-10-18'],
    }),
    traffic: traffic([null, null, null, null, null]),
    result: 'likely',
    why: 'AI crawler visits went from 0 to 1,240 a week after the change. Traffic is not attributed to a robots.txt change on its own.',
    citations: [],
    windows: [row('AI crawler requests / week', 0, [610, 980, 1240, null])],
  },
  {
    id: 'act-6',
    kind: 'outreach',
    title: 'Listed in "Top 10 UK running brands" roundup',
    targetUrl: '/',
    placedOn: 'ukfitnessreview.com',
    actor: 'signalor',
    at: day('2026-11-11'),
    stages: stages({ live: ['2026-11-11'], crawled: ['2026-11-13', 'GPTBot'] }),
    traffic: traffic([93, 88, 6, 2, 214]),
    result: 'direct',
    why: 'Visits arrived through the tagged link in the roundup.',
    citations: [],
    windows: [row('Visits to /', 0, [61, 88, null, null]), row('Orders', 0, [1, 2, null, null])],
  },
  {
    id: 'act-7',
    kind: 'plan_deliverable',
    title: 'Fix robots.txt AI bot access (client dev)',
    targetUrl: '/robots.txt',
    actor: 'client',
    at: day('2026-11-20'),
    stages: stages({}),
    traffic: traffic([null, null, null, null, null]),
    result: 'waiting',
    why: 'Shared with the client on Nov 20; not live yet, so there is nothing to measure.',
    citations: [],
    windows: [row('AI crawler requests / week', 1240, [null, null, null, null])],
  },
  {
    id: 'act-8',
    kind: 'satellite_article',
    title: 'Carbon plate vs foam: what actually makes you faster',
    targetUrl: '/collections/racing',
    placedOn: 'pacelab.io',
    actor: 'signalor',
    at: day('2026-11-23'),
    stages: stages({ live: ['2026-11-23'] }),
    traffic: traffic([12, 11, 1, 0, 0]),
    result: 'waiting',
    why: 'Live 4 days ago; the first 7-day window has not passed yet.',
    citations: [],
    windows: [row('Visits to /collections/racing', 30, [null, null, null, null])],
  },
  {
    id: 'act-9',
    kind: 'content',
    title: 'Size guide rewritten for AI answers',
    targetUrl: '/pages/size-guide',
    actor: 'client',
    at: day('2026-10-25'),
    stages: stages({ live: ['2026-10-25'], crawled: ['2026-10-27', 'OAI-SearchBot'] }),
    traffic: traffic([null, null, null, null, null]),
    result: 'unknown',
    why: 'The page has no tracker yet, so visits and orders are not measured.',
    citations: [],
    windows: [row('Visits to /pages/size-guide', null, [null, null, null, null])],
  },
]

/** Visits from AI answers, for design previews. */
export const SAMPLE_AI_VISITS: AiVisits = {
  total: 1240,
  byEngine: [
    { engine: 'ChatGPT', visits: 610 },
    { engine: 'Perplexity', visits: 380 },
    { engine: 'Gemini', visits: 170 },
    { engine: 'Claude', visits: 80 },
  ],
}
