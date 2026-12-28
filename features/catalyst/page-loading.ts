/** Every page (or Signals tab) with its own loading outline. */
export type LoadingPage =
  | 'overview'
  | 'prompts'
  | 'prompt'
  | 'cited-urls'
  | 'trends'
  | 'readiness'
  | 'competitors'
  | 'competitor'
  | 'outcomes'
  | 'ai-mentions'
  | 'backlinks'
  | 'content'
  | 'calendar'
  | 'actions'
  | 'social'
  | 'shopping'
  | 'other'

/** `?tab=` and `?view=` names on Signals, old ones included. */
const SIGNALS: Record<string, LoadingPage> = {
  prompts: 'prompts',
  visibility: 'cited-urls',
  'cited-urls': 'cited-urls',
  insights: 'trends',
  website: 'readiness',
  crawlers: 'readiness',
  siteone: 'readiness',
  competitors: 'competitors',
  outcomes: 'outcomes',
  actions: 'outcomes',
  backlinks: 'outcomes',
  'ai-mentions': 'ai-mentions',
}

const PAGES: Record<string, LoadingPage> = {
  'prompt-tracker': 'prompts',
  insights: 'trends',
  crawlers: 'readiness',
  competitors: 'competitors',
  backlinks: 'backlinks',
  content: 'content',
  calendar: 'calendar',
  actions: 'actions',
  socials: 'social',
  shopping: 'shopping',
}

/** `/dashboard/<this>` addresses that are lists, not a brand. */
const NOT_BRANDS = ['customers', 'brands']

function signalsPage(tab: string | null, view: string | null): LoadingPage {
  return SIGNALS[view ?? ''] ?? SIGNALS[tab ?? ''] ?? 'prompts'
}

/** Pages about one prompt or one competitor. */
function itemPage(page: string): LoadingPage {
  return page === 'competitors' ? 'competitor' : 'prompt'
}

const HAS_ITEMS = ['competitors', 'prompt-tracker']

/** Which page an address opens, so its outline can show before the brand is known. */
export function loadingPage(
  pathname: string,
  tab: string | null,
  view: string | null,
): LoadingPage {
  const [root, brand, page, item] = pathname.split('/').filter(Boolean)
  if (root !== 'dashboard' || !brand || NOT_BRANDS.includes(brand)) return 'other'
  if (!page) return 'overview'
  if (page === 'visibility') return signalsPage(tab, view)
  return item && HAS_ITEMS.includes(page) ? itemPage(page) : (PAGES[page] ?? 'other')
}
