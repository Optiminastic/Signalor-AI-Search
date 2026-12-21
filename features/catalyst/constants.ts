import {
  IconAppsFilled,
  IconCalendarFilled,
  IconClipboardListFilled,
  IconFileTextFilled,
  IconLayoutGridFilled,
  IconLinkFilled,
  IconPencilFilled,
  IconMessagesFilled,
  IconRadarFilled,
  IconSquareRoundedCheckFilled,
} from '@tabler/icons-react'
import type { TablerIcon } from '@tabler/icons-react'

import { Facebook, Instagram, Search, Store } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

/* ------------------------------------------------------------------ tokens */
/* Brand pulled from the auth (sign-in / sign-up) theme: --primary #e04a3d,
   .auth-cta-btn hover #c53f34 / active #b9382d, tint = bg-primary/10. */
export const BRAND = '#e04a3d'
export const BRAND_STRONG = '#c53f34'
export const BRAND_SOFT = 'rgba(224, 74, 61, 0.10)'
export const GREEN = '#2FBE7E'
export const YELLOW = '#F6B93B'
export const BLUE = '#3B9EF6'
export const PURPLE = '#8B5CF6'
export const POS = '#2FBE7E'
export const POS_BG = '#E7F7EF'
export const NEG = '#E5484D'
export const NEG_BG = '#FDECEC'

/** Competitor swatches, in order (own brand uses BRAND). Shared by avatars and charts. */
export const COMPETITOR_PALETTE = [
  '#111827',
  '#0EA5A4',
  '#6366F1',
  '#F59E0B',
  '#2563EB',
  '#DB2777',
  '#059669',
  '#7C3AED',
] as const

/** The swatch for the n-th competitor (wraps around the palette). */
export function competitorColor(index: number): string {
  return COMPETITOR_PALETTE[index % COMPETITOR_PALETTE.length] ?? COMPETITOR_PALETTE[0]
}

/**
 * The Overview's six colours, in order: the KPI accent bars, the chart's series (your
 * brand first, then competitors) and the six pillar rings. All read on light and dark cards.
 */
export const OVERVIEW_PALETTE = [
  '#4F8EF7',
  '#F06BAA',
  '#F59E42',
  '#8B7CF6',
  '#2FBE7E',
  '#14A39A',
] as const

export function overviewColor(index: number): string {
  return OVERVIEW_PALETTE[index % OVERVIEW_PALETTE.length] ?? OVERVIEW_PALETTE[0]
}

/* Logo sizing scale (px). Keeps brand favicons and engine/model logos visually
   consistent across the app. `base` is the default content logo (list rows,
   cards, opportunities, rankings, citations, share-of-voice); `chip` is for
   dense inline clusters (e.g. stacked engine icons beside a brand name);
   `header` is a large brand identity (page/section headers). */
export const LOGO_SIZE = {
  chip: 16,
  base: 20,
  header: 28,
} as const

/* -------------------------------------------------------------------- types */
export interface NavEntry {
  icon: TablerIcon
  label: string
  href: string
  badge?: number
  /** Extra brand-relative paths that also count as "on this page" (drill-downs). */
  alsoMatch?: string[]
}

export interface ChannelRow {
  icon: LucideIcon
  name: string
  amount: string
  change: string
  positive: boolean
}

export interface SplitRow {
  label: string
  pct: string
  change: string
  positive: boolean
  color: string
}

export interface FunnelRow {
  name: string
  num: string
  change: string
  positive: boolean
}

export interface TableRow {
  name: string
  icon: LucideIcon
  color: string
  percent: string
  total: string
}

/* --------------------------------------------------------------------- data */
export const MAIN_NAV: NavEntry[] = [
  // Pillars + GEO detail pages are Overview drill-downs, so Overview stays lit.
  { icon: IconLayoutGridFilled, label: 'Overview', href: '', alsoMatch: ['pillars', 'geo'] },
]

/**
 * One flat entry, not a group. Everything that used to be a child of Monitor is
 * now a tab on the same surface (see MonitoringTabs), so the rail stays one word
 * deep and the sub-pages are one click apart instead of behind a disclosure.
 *
 * `alsoMatch` keeps the item lit on the standalone routes, which still exist for
 * deep links and for the competitor detail page.
 */
export const SIGNALS_NAV: NavEntry = {
  icon: IconRadarFilled,
  label: 'Signals',
  href: 'visibility',
  alsoMatch: ['insights', 'crawlers', 'competitors', 'brand-profile', 'sitemap', 'prompt-tracker'],
}

// Plan: the 30-60-90 day roadmap of deliverables (Smart Forecast + SOW & Governance).
// Distinct from Actions' daily task list: a deliverable groups the work, Actions do it.
export const PLAN_NAV: NavEntry = {
  icon: IconClipboardListFilled,
  label: 'Plan',
  href: 'plan',
}

// Calendar: the Growth Agent's month plan day by day (what it will publish and send).
// Separate from Plan, which is the agency's deliverables roadmap.
export const CALENDAR_NAV: NavEntry = {
  icon: IconCalendarFilled,
  label: 'Calendar',
  href: 'calendar',
}

// Actions (the plan + tasks board) stays a top-level entry so its open-task
// badge is always visible — it's the core "do the work" surface.
export const ACTIONS_NAV: NavEntry = {
  icon: IconSquareRoundedCheckFilled,
  label: 'Actions',
  href: 'actions',
  alsoMatch: ['tasks', 'agent'],
}

// Shopping ('shopping') is hidden from the sidebar for now; its page still
// exists. Add it back here to show it.
export const OPTIMIZATION_NAV: NavEntry[] = [
  { icon: IconPencilFilled, label: 'Content', href: 'content', alsoMatch: ['optimisation'] },
  { icon: IconLinkFilled, label: 'Backlinks', href: 'backlinks' },
]

/** Reports: the white-label monthly report for the brand's client. */
export const REPORTS_NAV: NavEntry = { icon: IconFileTextFilled, label: 'Reports', href: 'reports' }

// Integrations stands alone at the top level (it's the connect-your-stack hub,
// not an optimisation surface).
export const INTEGRATIONS_NAV: NavEntry = {
  icon: IconAppsFilled,
  label: 'Integrations',
  href: 'integrations',
}

/** Social: one sidebar entry; Reddit and Quora are tabs on that page. */
export const SOCIAL_NAV: NavEntry = { icon: IconMessagesFilled, label: 'Social', href: 'socials' }

export const SALES_LINE: number[] = [
  60, 40, 66, 30, 58, 20, 52, 44, 70, 34, 62, 26, 54, 42, 64, 28, 50, 36, 58, 44,
]

export const SALES_CHANNELS: ChannelRow[] = [
  { icon: Store, name: 'Online Store', amount: '$52.12', change: '+4.5%', positive: true },
  { icon: Facebook, name: 'Facebook', amount: '$38.45', change: '-2.8%', positive: false },
  { icon: Instagram, name: 'Instagram', amount: '$37.75', change: '+3.2%', positive: true },
]

export const VISITOR_SPLIT: SplitRow[] = [
  { label: 'Desktop', pct: '27%', change: '-3.2%', positive: false, color: YELLOW },
  { label: 'Tablet', pct: '12%', change: '-6.4%', positive: false, color: BLUE },
  { label: 'Mobile', pct: '61%', change: '+0.8%', positive: true, color: PURPLE },
]

export const FUNNEL: FunnelRow[] = [
  { name: 'Added to Cart', num: '3,842', change: '+1.8%', positive: true },
  { name: 'Reached Checkout', num: '1,256', change: '-1.2%', positive: false },
  { name: 'Purchased', num: '649', change: '+2.4%', positive: true },
]

export const CHANNEL_TABLE: TableRow[] = [
  { name: 'Facebook', icon: Facebook, color: BLUE, percent: '28%', total: '6,958' },
  { name: 'Instagram', icon: Instagram, color: PURPLE, percent: '23%', total: '5,716' },
  { name: 'Google', icon: Search, color: BRAND, percent: '32%', total: '7,952' },
]

// Weekly Visitors radar: New vs Returning visitors across the days of the week.
export const RADAR_AXES: string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const RADAR_NEW: number[] = [0.7, 0.85, 0.6, 0.78, 0.92, 0.5, 0.45]
export const RADAR_RETURNING: number[] = [0.5, 0.6, 0.72, 0.55, 0.68, 0.82, 0.6]

// Conversion Rate area chart — one value per month tick (FEB…JUL).
export const CONV_SERIES: number[] = [26, 34, 30, 40, 72, 52]

export const CURRENT_USER = {
  name: 'James Brown',
  email: 'james@signalor.com',
  avatar: 'https://i.pravatar.cc/80?img=12',
}

/** Query param that deep-links the prompt tracker to a single prompt, e.g.
 *  `/dashboard/<slug>/prompt-tracker?prompt=42`. Lives here rather than in the
 *  tracker component so a task row can link to it without importing the whole
 *  view into its bundle. */
export const PROMPT_PARAM = 'prompt'

/** Engine colours (theme tokens, light and dark): one per engine, so every chart agrees. */
export const ENGINE_PALETTE = [
  'var(--cat-engine-1)',
  'var(--cat-engine-2)',
  'var(--cat-engine-3)',
  'var(--cat-engine-4)',
  'var(--cat-engine-5)',
  'var(--cat-engine-6)',
  'var(--cat-engine-7)',
  'var(--cat-engine-8)',
  'var(--cat-engine-9)',
] as const

/** Each engine keeps the same colour on every brand and chart (index into ENGINE_PALETTE). */
const ENGINE_SLOT: Record<string, number> = {
  perplexity: 0,
  chatgpt: 1,
  openai: 1,
  gemini: 2,
  claude: 3,
  anthropic: 3,
  copilot: 4,
  bing: 4,
  google: 5,
  google_ai_overview: 5,
  grok: 6,
  deepseek: 7,
  llama: 8,
  meta: 8,
}

/** The engine's own colour; an unlisted engine cycles the palette by its position. */
export function engineColor(engine: string, fallbackIndex = 0): string {
  const slot = ENGINE_SLOT[engine.toLowerCase()] ?? fallbackIndex % ENGINE_PALETTE.length
  return ENGINE_PALETTE[slot] ?? ENGINE_PALETTE[0]
}
