import type { DashboardCard, DashboardTile } from '@/lib/api/agent-mode-cards'

/** How many cards one reply shows; more than this crowds out the answer. */
export const MAX_CARDS = 3

/** One card per area (the latest read wins), in the order the areas were first read. */
export function cardsToShow(cards: DashboardCard[]): DashboardCard[] {
  const latest = new Map<string, DashboardCard>()
  for (const card of cards) latest.set(card.area, card)
  return [...latest.values()].slice(0, MAX_CARDS)
}

/** `prompt-tracker`, `actions`, `prompt-tracker?prompt=42`: nothing else may become a link. */
const SAFE_PATH = /^[a-z][a-z-]*(\?[a-z]+=\d+)?$/

/** The dashboard URL for a card or row path, or null when the path is not one we expect. */
export function dashboardHref(orgSlug: string, path: string | undefined): string | null {
  const base = `/dashboard/${encodeURIComponent(orgSlug)}`
  if (path === '') return base
  if (!path || !SAFE_PATH.test(path)) return null
  return `${base}/${path}`
}

const ONE_DECIMAL = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })

/** "34.5%", "48/100", "1,240". */
export function tileValue(tile: DashboardTile): string {
  return `${ONE_DECIMAL.format(tile.value)}${tile.unit}`
}

export interface TileChange {
  text: string
  positive: boolean
}

/** The change vs the previous period ("+4.2", "-1.5"), or null when there is none to show. */
export function tileChange(tile: DashboardTile): TileChange | null {
  if (tile.change === null || tile.change === 0) return null
  const sign = tile.change > 0 ? '+' : '-'
  return { text: `${sign}${ONE_DECIMAL.format(Math.abs(tile.change))}`, positive: tile.change > 0 }
}

/** Follow-up keys for the areas a reply read, e.g. `read_dashboard:prompts`. */
export function cardToolKeys(cards: DashboardCard[]): string[] {
  return cardsToShow(cards).map(card => `read_dashboard:${card.area}`)
}
