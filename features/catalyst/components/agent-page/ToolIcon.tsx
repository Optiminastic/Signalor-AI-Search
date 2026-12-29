import type { LucideIcon } from 'lucide-react'

import { stepLogo, toolFamily, type ToolFamily } from '@/features/catalyst/agent-tool-labels'
import {
  ActivityLine,
  BellLine,
  BlocksLine,
  BookmarkLine,
  BookOpenLine,
  CalendarLine,
  FileSearchLine,
  FileTextLine,
  GaugeLine,
  GlobeLine,
  HashLine,
  HeartPulseLine,
  LayoutLine,
  MailLine,
  MessageLine,
  PenLineOutline,
  PlugLine,
  RepeatLine,
  SettingsLine,
  ShareLine,
  ShieldCheckLine,
  ShoppingBagLine,
  TargetLine,
  UsersLine,
} from '@/lib/icons'

const FAMILY_ICONS: Record<ToolFamily, LucideIcon> = {
  read: LayoutLine,
  web: GlobeLine,
  knowledge: BookOpenLine,
  write: PenLineOutline,
  plan: CalendarLine,
  memory: BookmarkLine,
  check: GaugeLine,
  app: BlocksLine,
  routine: RepeatLine,
  settings: SettingsLine,
  ask: MessageLine,
  verify: ShieldCheckLine,
}

/** What each reading tool looks at, so a list of them is not the same icon over and over. */
const TOOL_ICONS: Record<string, LucideIcon> = {
  get_activity: ActivityLine,
  get_plan: CalendarLine,
  get_progress: GaugeLine,
  get_approvals: BellLine,
  get_outreach: MailLine,
  get_guest_posts: MailLine,
  get_positioning: TargetLine,
  get_prompt_presence: MessageLine,
  get_keywords: HashLine,
  get_competitor_tracking: UsersLine,
  get_site_health: HeartPulseLine,
  get_indexing: FileSearchLine,
  get_social: ShareLine,
  get_connections: PlugLine,
  get_integrations: PlugLine,
  get_store_data: ShoppingBagLine,
  get_article: FileTextLine,
  read_page: GlobeLine,
}

const LOGO_PX = 14
const ICON_PX = 15

interface ToolIconProps {
  step: { tool: string; app?: string }
}

/**
 * What a tool is, at a glance: the logo of the app or product it worked with, on a
 * white chip so a dark mark stays visible in dark mode; else a light line icon for
 * what it looked at. Both take the same space, so the words beside them line up.
 */
export function ToolIcon({ step }: ToolIconProps): JSX.Element {
  const logo = stepLogo(step)
  if (logo) {
    return (
      <span className="grid size-5 shrink-0 place-items-center rounded-[6px] border border-[var(--cat-border)] bg-white">
        {/* Local files and an external logo host: a plain img, like the dashboard's other logos. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo}
          alt=""
          width={LOGO_PX}
          height={LOGO_PX}
          className="size-3.5 object-contain"
        />
      </span>
    )
  }
  const Icon = TOOL_ICONS[step.tool] ?? FAMILY_ICONS[toolFamily(step.tool)]
  return (
    <span className="grid size-5 shrink-0 place-items-center text-[var(--cat-ink-3)]">
      <Icon size={ICON_PX} strokeWidth={1.75} aria-hidden />
    </span>
  )
}
