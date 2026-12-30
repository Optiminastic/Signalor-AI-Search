import { CONTROL_CHIP, ICON_TILE } from '@/features/catalyst/components/control-styles'
import {
  Bell,
  Calendar,
  HelpCircle,
  MessageSquare,
  Moon,
  PanelLeft,
  Search,
  Sparkles,
  Sun,
} from '@/lib/icons'
import { cn } from '@/lib/utils'

import { SAMPLE_USER } from './dashboard-data'

const TILE_ICON = 17
const TILES = [MessageSquare, HelpCircle, Bell] as const
const WIDE_CHIP = 'hidden @[640px]:inline-flex'

/** The sun and moon pair, with light selected. */
function ThemePair(): JSX.Element {
  return (
    <span className="bg-background-primary-default hidden h-[34px] shrink-0 items-center gap-1 rounded-full border border-[var(--cat-border)] p-1 shadow-xs @[640px]:inline-flex">
      <span className="bg-background-secondary-default grid size-[26px] place-items-center rounded-full text-[var(--cat-ink)] shadow-xs">
        <Sun className="size-4" />
      </span>
      <span className="grid size-[26px] place-items-center text-[var(--cat-ink-3)]">
        <Moon className="size-4" />
      </span>
    </span>
  )
}

function SearchField(): JSX.Element {
  return (
    <span className="bg-background-primary-default relative flex h-[34px] w-full max-w-[370px] items-center rounded-lg border border-[var(--cat-control-border)] pl-9 text-[13px] text-[var(--cat-ink-3)]">
      <span className="absolute left-3">
        <Search size={15} />
      </span>
      <span className="truncate">Search pages, competitors…</span>
      <kbd className="absolute right-2 rounded border border-[var(--cat-border)] px-1.5 text-[11px] font-medium">
        ⌘K
      </kbd>
    </span>
  )
}

/** The chips left of the icon tiles: calendar, the Agent, live visitors and credits. */
function Chips(): JSX.Element {
  return (
    <>
      <span className={cn(CONTROL_CHIP, WIDE_CHIP)}>
        <Calendar size={15} />
        Calendar
      </span>
      <span className={cn(CONTROL_CHIP, 'gap-2')}>
        <Sparkles size={16} strokeWidth={1.9} className="text-primary-ink" />
        Agent
      </span>
      <span className={cn(CONTROL_CHIP, WIDE_CHIP, 'gap-1.5')}>
        <span className="bg-success size-1.5 rounded-full" />
        <span className="font-semibold tabular-nums">12</span>
        <span className="text-[var(--cat-ink-3)]">live</span>
      </span>
      <span className={cn(CONTROL_CHIP, WIDE_CHIP, 'gap-1.5')}>
        <span className="font-semibold tabular-nums">1,240</span>
        <span className="text-[var(--cat-ink-3)]">cr</span>
      </span>
    </>
  )
}

/** The dashboard's top bar: search on the left, the Agent, credits and account on the right. */
export function DashTopbar(): JSX.Element {
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-[var(--cat-border)] pb-3">
      <span className={cn(ICON_TILE, 'hidden @[640px]:grid')}>
        <PanelLeft size={TILE_ICON} />
      </span>
      <SearchField />
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <Chips />
        <ThemePair />
        {TILES.map((Icon, index) => (
          <span key={index} className={cn(ICON_TILE, 'hidden @[640px]:grid')}>
            <Icon size={TILE_ICON} />
          </span>
        ))}
        <span className="mx-1 h-5 w-px bg-[var(--cat-border)]" />
        <span className="bg-primary-strong grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full text-[12px] font-semibold text-white">
          {SAMPLE_USER.initials}
        </span>
      </div>
    </div>
  )
}
