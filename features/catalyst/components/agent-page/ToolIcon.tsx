import type { LucideIcon } from 'lucide-react'

import { stepLogo, toolFamily, type ToolFamily } from '@/features/catalyst/agent-tool-labels'
import {
  Blocks,
  Bookmark,
  CalendarDays,
  Eye,
  Gauge,
  Globe,
  HelpCircle,
  Lightbulb,
  PenLine,
  Play,
  Search,
  SlidersHorizontal,
} from '@/lib/icons'

const FAMILY_ICONS: Record<ToolFamily, LucideIcon> = {
  read: Eye,
  web: Globe,
  knowledge: Lightbulb,
  write: PenLine,
  plan: CalendarDays,
  memory: Bookmark,
  check: Gauge,
  app: Blocks,
  routine: Play,
  settings: SlidersHorizontal,
  ask: HelpCircle,
  verify: Search,
}

const LOGO_PX = 12
const ICON_PX = 13

interface ToolIconProps {
  step: { tool: string; app?: string }
}

/**
 * What a tool is, at a glance: the logo of the app or product it worked with, on a
 * white chip so a dark mark stays visible in dark mode; else an icon for its kind of work.
 */
export function ToolIcon({ step }: ToolIconProps): JSX.Element {
  const logo = stepLogo(step)
  if (logo) {
    return (
      <span className="grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-[var(--cat-border)] bg-white">
        {/* Local files and an external logo host: a plain img, like the dashboard's other logos. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={LOGO_PX} height={LOGO_PX} className="size-3 object-contain" />
      </span>
    )
  }
  const Icon = FAMILY_ICONS[toolFamily(step.tool)]
  return (
    <span className="grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-[var(--cat-hover)] text-[var(--cat-ink-2)]">
      <Icon size={ICON_PX} strokeWidth={2} aria-hidden />
    </span>
  )
}
