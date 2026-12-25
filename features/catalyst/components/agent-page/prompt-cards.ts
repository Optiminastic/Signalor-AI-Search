import { boardTabFrom, type BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'
import { dashboardHref } from '@/features/catalyst/components/agent-page/dashboard-cards'
import type { ConnectPrompt, OwnerPrompt, ShortcutPrompt } from '@/lib/api/agent-mode-cards'
import type { ReplyCheck } from '@/lib/api/agent-mode-chat'

/** More than this under one reply reads as a menu, not a next step. */
export const MAX_SHORTCUTS = 2
export const MAX_CONNECTS = 2

function identity(prompt: OwnerPrompt): string {
  if (prompt.kind === 'connect') return `connect:${prompt.tool}`
  if (prompt.kind === 'shortcut') return `shortcut:${prompt.target}:${prompt.key}`
  return 'question'
}

const LIMITS: Record<OwnerPrompt['kind'], number> = {
  connect: MAX_CONNECTS,
  shortcut: MAX_SHORTCUTS,
  question: 1,
}
const ORDER: OwnerPrompt['kind'][] = ['connect', 'shortcut', 'question']

/**
 * What to show under a reply: each button once (the latest wins), a few of each kind,
 * and the question last so its choices sit right above the message box.
 */
export function promptsToShow(prompts: OwnerPrompt[]): OwnerPrompt[] {
  const latest = new Map<string, OwnerPrompt>()
  for (const prompt of prompts) latest.set(identity(prompt), prompt)
  const unique = [...latest.values()]
  return ORDER.flatMap(kind => unique.filter(p => p.kind === kind).slice(0, LIMITS[kind]))
}

export type ShortcutTarget = { tab: BoardTab } | { href: string } | null

/** Where a shortcut leads: a visible Agent tab, a dashboard page, or nowhere we know. */
export function shortcutTarget(prompt: ShortcutPrompt, orgSlug: string): ShortcutTarget {
  if (prompt.target === 'tab') {
    const tab = boardTabFrom(prompt.key)
    return tab ? { tab } : null
  }
  const href = dashboardHref(orgSlug, prompt.key)
  return href ? { href } : null
}

/** The dashboard's own Integrations page (Search Console, Analytics). */
export function dashboardIntegrationsHref(orgSlug: string): string {
  return `/dashboard/${encodeURIComponent(orgSlug)}/integrations`
}

/** One plain sentence for what the check could not confirm, or null when there is nothing to say. */
export function checkNote(check: ReplyCheck | null): string | null {
  if (!check) return null
  if (check.unverified.length > 0) {
    const figures = check.unverified.join(', ')
    const plural = check.unverified.length === 1 ? 'This figure is' : 'These figures are'
    return `${plural} not in your Signalor data, so treat with care: ${figures}.`
  }
  if (check.unbacked) {
    return 'This reply says something was done, but nothing was changed. Check before relying on it.'
  }
  return null
}

/** Logos we ship for Signalor's own tools; a connected app's logo comes from the provider. */
const TOOL_LOGOS: Record<string, string> = {
  gmail: '/logos/gmail.svg',
  hunter: '/logos/hunter.png',
  apollo: '/logos/apollo.png',
  buffer: '/logos/buffer.png',
  keyword_data: '/logos/semrush.svg',
  search_console: '/logos/search-console.svg',
  google_analytics: '/logos/google-analytics.svg',
  shopify: '/logos/shopify.svg',
  wordpress: '/logos/wordpress.svg',
}
const APP_LOGOS = 'https://logos.composio.dev/api'

/** The logo for the tool a connect card is about, or null when we have none. */
export function toolLogo(prompt: ConnectPrompt): string | null {
  if (prompt.via === 'app') return `${APP_LOGOS}/${encodeURIComponent(prompt.tool)}`
  return TOOL_LOGOS[prompt.tool] ?? null
}
