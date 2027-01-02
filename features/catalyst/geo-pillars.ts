/** Wording for the GEO pillars box (Website > AI readiness). Pure: no React. */
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import { typeOf, type DomainTypes } from '@/features/catalyst/overview-citation-changes'
import type {
  BrandMentions,
  CitedPage,
  CitedPages,
  GeoBot,
  GeoPillars,
} from '@/lib/api/geo-pillars'

const FULL_POINTS = 100
const UNKNOWN_COLOR = 'var(--cat-ink-3)'

export interface BotState {
  label: string
  color: string
  hint: string
}

const VISIT: Record<GeoBot['access'], BotState> = {
  ok: { label: 'Gets the page', color: GREEN, hint: 'The bot was let in and got your homepage.' },
  blocked: {
    label: 'Blocked',
    color: NEG,
    hint: 'Your site refused this bot but let an ordinary browser in.',
  },
  challenge: {
    label: 'Bot challenge',
    color: YELLOW,
    hint: 'The bot got a verification page (e.g. Cloudflare) instead of your content.',
  },
  rule_only: {
    label: 'Allowed',
    color: GREEN,
    hint: 'This is a robots.txt setting, not a bot that visits. Your robots.txt allows it.',
  },
  unknown: {
    label: 'Not checked',
    color: UNKNOWN_COLOR,
    hint: 'We could not tell whether your site lets this bot in. This is not a block.',
  },
}

/** What to say about a bot. A robots.txt block comes first: a well-behaved bot never visits then. */
export function botState(bot: GeoBot): BotState {
  if (bot.allowed === false) {
    return { label: 'Blocked', color: NEG, hint: 'Your robots.txt tells this bot to stay out.' }
  }
  if (bot.allowed === null && bot.access === 'rule_only') return VISIT.unknown
  return VISIT[bot.access]
}

export function robotsNote(bot: GeoBot): string {
  if (bot.allowed === null) return 'robots.txt couldn’t be read'
  return bot.allowed ? 'robots.txt allows it' : 'robots.txt blocks it'
}

/** The line beside the total: what it is based on, or why there is none yet. */
export function scoreNote(data: GeoPillars): string {
  if (data.status === 'measuring') return 'Measuring your site. This takes a few minutes.'
  if (data.status === 'none') return 'Measured at your next analysis.'
  if (data.value === null) return 'Not enough data to score yet.'
  if (data.measured_points >= FULL_POINTS) return 'Every pillar measured'
  return `Based on ${data.measured_points} of 100 points. The rest could not be measured.`
}

/** "We scanned 10 pages of your site and checked 14 AI bots to get this result." Empty when unknown. */
export function scanNote({ pages_read: pages = 0, bots }: GeoPillars): string {
  if (pages === 0) return ''
  const tested = bots.filter(bot => botState(bot).color !== UNKNOWN_COLOR).length
  const also = tested > 0 ? ` and checked ${tested} AI ${plural('bot', tested)}` : ''
  return `We scanned ${pages} ${plural('page', pages)} of your site${also} to get this result.`
}

function plural(word: string, count: number): string {
  return count === 1 ? word : `${word}s`
}

export const ALL_PLACES = 'All'

/** Places with at least one page, "All" first, for the filter. */
export function placeOptions({ pages, places }: BrandMentions): { value: string; count: number }[] {
  const found = places.flatMap(p => (p.count ? [{ value: p.place, count: p.count }] : []))
  return [{ value: ALL_PLACES, count: pages.length }, ...found]
}

/** "Not found on Wikipedia, Reddit." Places whose search failed are left out: we don't know. */
export function missingLine({ places }: BrandMentions): string {
  const missing = places.filter(p => p.count === 0).map(p => p.place)
  return missing.length > 0 ? `Not found on ${missing.join(', ')}.` : ''
}

export type GapGroup = 'open' | 'brands'

/**
 * Pages you could get onto (guides, reviews, marketplaces, forums) apart from other companies'
 * own sites, which rarely list anyone else. A site whose type isn't known yet stays with the first.
 */
export function gapGroups(pages: CitedPage[], types: DomainTypes): Record<GapGroup, CitedPage[]> {
  const isCompany = (page: CitedPage): boolean => {
    const type = typeOf(types, page.site)
    return type === 'brand' || type === 'competitors'
  }
  return { open: pages.filter(p => !isCompany(p)), brands: pages.filter(isCompany) }
}

/** "We opened 150 of the 278 pages… 0 mention you, 97 don't and 53 couldn't be read." */
export function gapSummary({ total, opened, mentions, unknown, pages }: CitedPages): string {
  const which = opened < total ? `the ${opened} most used of ${total} pages` : `all ${total} pages`
  return (
    `AI engines used these as sources for your prompts. We opened ${which}: ` +
    `${mentions} mention you, ${pages.length} don’t, ${unknown} couldn’t be checked.`
  )
}

/** One colour per pillar: the Overview's six, then four more so none repeats. */
const PILLAR_COLORS = [
  '#4F8EF7',
  '#F06BAA',
  '#F59E42',
  '#8B7CF6',
  '#2FBE7E',
  '#E5604D',
  '#14A39A',
  '#A1782B',
  '#4F6BD8',
  '#D1489B',
] as const

export function pillarColor(index: number): string {
  return PILLAR_COLORS[index % PILLAR_COLORS.length] ?? PILLAR_COLORS[0]
}

/** "llms.txt found"; empty when it wasn't checked. */
export function llmsNote(found: boolean | null): string {
  if (found === null) return ''
  return found ? 'llms.txt found' : 'llms.txt not found'
}

/** The bot got the page, or robots.txt allows one that never visits. */
export function botGetsIn(bot: GeoBot): boolean {
  return botState(bot).color === GREEN
}
