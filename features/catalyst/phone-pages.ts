/** What opens on a phone and what is kept for a desktop. */
import {
  IconAlertTriangleFilled,
  IconGaugeFilled,
  IconMessageCircleFilled,
  IconSparklesFilled,
  IconTrophyFilled,
  IconWorldFilled,
  type TablerIcon,
} from '@tabler/icons-react'

import {
  CALENDAR_NAV,
  INTEGRATIONS_NAV,
  MAIN_NAV,
  OPTIMIZATION_NAV,
  PLAN_NAV,
  REPORTS_NAV,
  SOCIAL_NAV,
} from '@/features/catalyst/constants'
import { loadingPage } from '@/features/catalyst/page-loading'

export type PhoneView =
  | 'dashboard'
  | 'responses'
  | 'cited'
  | 'readiness'
  | 'competitors'
  | 'errors'
  | 'desktop'

export interface PhonePage {
  label: string
  /** The brand's sub-path ('' is the Overview). */
  path: string
  /** Its icon in the menu; the same as in the desktop sidebar where that has the page. */
  icon: TablerIcon
  /** Its name in the server's access map: what an account without a plan may see of it. */
  section?: string
}

const OVERVIEW_ICON = MAIN_NAV[0]?.icon ?? IconGaugeFilled

export const PHONE_PAGES: (PhonePage & { view: PhoneView })[] = [
  { view: 'dashboard', label: 'Dashboard', icon: OVERVIEW_ICON, path: '' },
  {
    view: 'responses',
    label: 'Responses',
    icon: IconMessageCircleFilled,
    path: 'visibility?tab=prompts',
    section: 'prompts',
  },
  {
    view: 'cited',
    label: 'Cited pages',
    icon: IconWorldFilled,
    path: 'visibility?tab=visibility&view=cited-urls',
    section: 'cited_urls',
  },
  {
    view: 'readiness',
    label: 'AI readiness',
    icon: IconGaugeFilled,
    path: 'visibility?tab=website&view=crawlers',
    section: 'ai_readiness',
  },
  {
    view: 'competitors',
    label: 'Competitors',
    icon: IconTrophyFilled,
    path: 'visibility?tab=competitors',
    section: 'competitors',
  },
  {
    view: 'errors',
    label: 'Site errors',
    icon: IconAlertTriangleFilled,
    // No lock in the menu: without a plan it opens the errors with their pages.
    path: 'actions',
  },
]

const [CONTENT_NAV, BACKLINKS_NAV] = OPTIMIZATION_NAV

/** The account's own pages (settings, billing) hang under the user card, as on desktop. */
export const DESKTOP_PAGES: PhonePage[] = [
  { label: 'Plan', path: 'plan', icon: PLAN_NAV.icon, section: 'reports' },
  {
    label: 'Backlinks',
    path: 'backlinks',
    icon: BACKLINKS_NAV?.icon ?? PLAN_NAV.icon,
    section: 'backlinks',
  },
  {
    label: 'Content',
    path: 'content',
    icon: CONTENT_NAV?.icon ?? PLAN_NAV.icon,
    section: 'content',
  },
  { label: 'Agent', path: 'agent-mode', icon: IconSparklesFilled, section: 'agent' },
  { label: 'Reports', path: 'reports', icon: REPORTS_NAV.icon, section: 'reports' },
  { label: 'Calendar', path: 'calendar', icon: CALENDAR_NAV.icon },
  { label: 'Social', path: 'socials', icon: SOCIAL_NAV.icon },
  { label: 'Integrations', path: 'integrations', icon: INTEGRATIONS_NAV.icon },
]

const VIEWS: Partial<Record<ReturnType<typeof loadingPage>, PhoneView>> = {
  overview: 'dashboard',
  prompts: 'responses',
  'cited-urls': 'cited',
  readiness: 'readiness',
  competitors: 'competitors',
  actions: 'errors',
}
/** `/dashboard/<this>` addresses that are lists, not a brand. */
const NOT_BRANDS = ['customers', 'brands']

/** Which phone page an address opens; null for addresses that are not about one brand. */
export function phoneView(
  pathname: string,
  tab: string | null,
  view: string | null,
): PhoneView | null {
  const [root, brand] = pathname.split('/').filter(Boolean)
  if (root !== 'dashboard' || !brand || NOT_BRANDS.includes(brand)) return null
  // Keywords is a Signals tab without a phone version; an unknown tab would open Responses.
  if (tab === 'keywords' || view === 'keywords') return 'desktop'
  return VIEWS[loadingPage(pathname, tab, view)] ?? 'desktop'
}

/** The desktop page an address belongs to, for its name and its lock. */
export function desktopPage(pathname: string): PhonePage {
  const [, , page = ''] = pathname.split('/').filter(Boolean)
  return (
    DESKTOP_PAGES.find(p => p.path === page) ?? {
      label: 'This page',
      path: page,
      icon: OVERVIEW_ICON,
    }
  )
}
