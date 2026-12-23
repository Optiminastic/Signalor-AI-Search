import { PROMPT_PARAM } from '@/features/catalyst/constants'

/**
 * The dashboard page the owner opened the Agent from, so the Agent knows what
 * "this" means. Only a hint: the server keeps it only if it matches a known page.
 */
export interface AgentOrigin {
  /** A dashboard path segment, e.g. `prompt-tracker`; `overview` for the brand's home. */
  page: string
  /** The id open on that page (a prompt or a competitor), when there is one. */
  item?: number
}

export const ORIGIN_PAGE_PARAM = 'from'
export const ORIGIN_ITEM_PARAM = 'item'

const OVERVIEW = 'overview'
const DASHBOARD_ROOT = 'dashboard'

/** Pages the Agent can read, with the name the owner knows them by. */
const PAGE_LABELS: Record<string, string> = {
  [OVERVIEW]: 'Overview',
  geo: 'Overview',
  pillars: 'Overview',
  visibility: 'Visibility',
  insights: 'Insights',
  'prompt-tracker': 'Prompt Tracker',
  competitors: 'Competitors',
  recommendations: 'Recommendations',
  actions: 'Actions',
  tasks: 'Actions',
  analytics: 'Analytics',
  content: 'Content',
  optimisation: 'Content',
  sitemap: 'Sitemap',
  crawlers: 'Crawlers',
  backlinks: 'Backlinks',
  shopping: 'Shopping',
}

/** Pages whose URL can carry the id of one open item. */
const PAGES_WITH_ITEMS = new Set(['prompt-tracker', 'competitors'])

function isKnownPage(page: string): boolean {
  return Object.prototype.hasOwnProperty.call(PAGE_LABELS, page)
}

function positiveInt(raw: string | null | undefined): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined
  const value = Number(raw)
  return Number.isSafeInteger(value) && value > 0 ? value : undefined
}

function withItem(page: string, item: number | undefined): AgentOrigin {
  return item && PAGES_WITH_ITEMS.has(page) ? { page, item } : { page }
}

/** The origin for a dashboard URL, or null when the Agent has nothing to read there. */
export function originFromLocation(pathname: string, search: URLSearchParams): AgentOrigin | null {
  const [root, slug, segment, id] = pathname.split('/').filter(Boolean)
  if (root !== DASHBOARD_ROOT || !slug) return null
  const page = segment ?? OVERVIEW
  if (!isKnownPage(page)) return null
  return withItem(page, positiveInt(id) ?? positiveInt(search.get(PROMPT_PARAM)))
}

/** Reads the origin back from the Agent page's own URL. */
export function originFromParams(search: URLSearchParams): AgentOrigin | null {
  const page = search.get(ORIGIN_PAGE_PARAM) ?? ''
  if (!isKnownPage(page)) return null
  return withItem(page, positiveInt(search.get(ORIGIN_ITEM_PARAM)))
}

/** The Agent page URL that remembers where the owner came from. */
export function agentHrefFrom(agentHref: string, origin: AgentOrigin | null): string {
  if (!origin) return agentHref
  const params = new URLSearchParams({ [ORIGIN_PAGE_PARAM]: origin.page })
  if (origin.item) params.set(ORIGIN_ITEM_PARAM, String(origin.item))
  return `${agentHref}?${params.toString()}`
}

export function originLabel(origin: AgentOrigin): string {
  return isKnownPage(origin.page) ? (PAGE_LABELS[origin.page] ?? '') : ''
}
