import {
  Activity,
  Brain,
  Building2,
  CircleCheck,
  FileText,
  Globe,
  LayoutDashboard,
  MessageSquareText,
  MessagesSquare,
  PenLine,
  Play,
  Search,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import type { KeyboardEvent } from 'react'

import { BLUE, BRAND, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'

export type BoardTab =
  | 'overview'
  | 'activity'
  | 'articles'
  | 'guest'
  | 'keywords'
  | 'social'
  | 'prompts'
  | 'business'
  | 'approvals'
  | 'indexing'
  | 'tracking'
  | 'runs'
  | 'brain'

export interface BoardBadges {
  awaiting: number
  outcomeUnknown: boolean
  articles: number
  social: number
  /** Guest posts waiting for the owner: a pitch to review, a contact to add, or a reply. */
  guest: number
  /** New keywords competitors win since last week. */
  keywords: number
  /** 1 while the brand has no Google Business Profile, so the owner sees there's one to create. */
  business: number
}

interface BoardTabsProps {
  value: BoardTab
  onChange: (tab: BoardTab) => void
  /** Drafts awaiting the owner, whether any send has an unknown outcome, and article drafts waiting. */
  badges: BoardBadges
}

const TABS: { id: BoardTab; label: string; className?: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'activity', label: 'Activity' },
  { id: 'articles', label: 'Articles' },
  { id: 'guest', label: 'Guest posts' },
  { id: 'prompts', label: 'Prompts' },
  { id: 'business', label: 'Google Business' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'indexing', label: 'Indexing' },
  { id: 'runs', label: 'Runs' },
  { id: 'brain', label: 'Brain' },
  { id: 'tracking', label: 'Tracking' },
]

/**
 * Tabs taken off the board for now (their panels stay in the code):
 * - Social: numbers aren't complete yet (YouTube, Reddit and follower counts need API keys).
 * - Keywords: waiting for search volumes (DataForSEO credit).
 * Put a tab back by removing it here and re-adding it to TABS.
 */
export const HIDDEN_TABS: ReadonlySet<BoardTab> = new Set<BoardTab>(['social', 'keywords'])

/** A tab named in a URL (`?tab=approvals`), if it is a real, visible tab. */
export function boardTabFrom(value: string | null): BoardTab | undefined {
  const tab = TABS.find(t => t.id === value)?.id
  return tab && !HIDDEN_TABS.has(tab) ? tab : undefined
}

export function boardPanelId(tab: BoardTab): string {
  return `agent-board-panel-${tab}`
}

function CountBadge({ count, label }: { count: number; label: string }): JSX.Element | null {
  if (count <= 0) return null
  return (
    <span
      className="bg-primary-strong rounded-sm px-1.5 text-[10.5px] leading-[16px] font-semibold text-white tabular-nums"
      aria-label={`${count} ${label}`}
    >
      {count}
    </span>
  )
}

function TabBadges({ badges }: Pick<BoardTabsProps, 'badges'>): JSX.Element {
  return (
    <>
      {badges.awaiting > 0 && (
        <span
          className="bg-primary-strong rounded-sm px-1.5 text-[10.5px] leading-[16px] font-semibold text-white tabular-nums"
          aria-label={`${badges.awaiting} awaiting approval`}
        >
          {badges.awaiting}
        </span>
      )}
      {badges.outcomeUnknown && (
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: YELLOW }}
          role="img"
          aria-label="A send has an unknown outcome"
        />
      )}
    </>
  )
}

/** Tab buttons that are actually on screen (Tracking is hidden on wide screens). */
function visibleTabs(list: HTMLElement): HTMLButtonElement[] {
  return Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]')).filter(
    tab => tab.offsetParent !== null,
  )
}

const KEY_STEP: Record<string, (index: number, count: number) => number> = {
  ArrowDown: (i, n) => (i + 1) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_i, n) => n - 1,
}

/** WAI-ARIA tabs keyboard pattern: arrows move between tabs, Home/End jump to the ends. */
function moveFocus(event: KeyboardEvent<HTMLDivElement>, onChange: (tab: BoardTab) => void): void {
  const step = KEY_STEP[event.key]
  if (!step) return
  const tabs = visibleTabs(event.currentTarget)
  const index = tabs.findIndex(tab => tab === document.activeElement)
  if (index < 0) return
  event.preventDefault()
  const next = tabs[step(index, tabs.length)]
  next.focus()
  onChange(next.dataset.tab as BoardTab)
}

/** The menu's groups, most important first; a tab not listed here is not shown. */
const GROUPS: { label: string; tabs: BoardTab[] }[] = [
  { label: 'At a glance', tabs: ['overview'] },
  { label: 'Needs you', tabs: ['approvals'] },
  { label: 'Content', tabs: ['articles', 'guest', 'social', 'business'] },
  { label: 'Results', tabs: ['prompts', 'indexing', 'tracking', 'keywords'] },
  { label: 'Agent', tabs: ['activity', 'runs', 'brain'] },
]

const ICONS: Record<BoardTab, LucideIcon> = {
  overview: LayoutDashboard,
  approvals: CircleCheck,
  articles: FileText,
  guest: PenLine,
  social: MessageSquareText,
  tracking: TrendingUp,
  prompts: MessagesSquare,
  indexing: Globe,
  keywords: Search,
  activity: Activity,
  runs: Play,
  brain: Brain,
  business: Building2,
}

const TEAL = '#0d9488'
const PINK = '#e1306c'

/** Each tab's own colour, on its icon tile, so the menu is told apart at a glance. */
const TAB_COLOR: Record<BoardTab, string> = {
  overview: BRAND,
  approvals: YELLOW,
  articles: BLUE,
  guest: PURPLE,
  social: PINK,
  business: GREEN,
  prompts: PURPLE,
  indexing: BLUE,
  tracking: GREEN,
  keywords: TEAL,
  activity: TEAL,
  runs: BLUE,
  brain: PINK,
}
/** How strong the tile's tint is behind the icon, as a share of the tab's colour. */
const TILE_TINT = 14

// The selected tab is a soft fill with an accent bar on its leading edge. Keyboard focus
// is an inset ring, so a focused tab never looks like an outlined button.
const TAB =
  'relative flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-left text-[13px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d]/60 focus-visible:outline-none focus-visible:ring-inset md:w-full'
const TAB_ON = 'bg-[var(--cat-hover)] font-semibold text-[var(--cat-ink)]'
const TAB_OFF = 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

type CountKey = 'articles' | 'guest' | 'keywords' | 'social' | 'business'

/** Which badge count each tab shows, and how it is read out. */
const WAITING: Partial<Record<BoardTab, { count: CountKey; label: string }>> = {
  articles: { count: 'articles', label: 'article drafts to review' },
  guest: { count: 'guest', label: 'guest posts waiting for you' },
  keywords: { count: 'keywords', label: 'new keyword gaps' },
  social: { count: 'social', label: 'post drafts to review' },
  business: { count: 'business', label: 'business listing to create' },
}

/** The count beside a tab, when that tab has something waiting. */
function TabCounts({ id, badges }: { id: BoardTab; badges: BoardBadges }): JSX.Element | null {
  if (id === 'approvals') return <TabBadges badges={badges} />
  const waiting = WAITING[id]
  return waiting ? <CountBadge count={badges[waiting.count]} label={waiting.label} /> : null
}

interface TabButtonProps {
  tab: (typeof TABS)[number]
  selected: boolean
  badges: BoardBadges
  onChange: (tab: BoardTab) => void
}

function TabButton({ tab, selected, badges, onChange }: TabButtonProps): JSX.Element {
  const Icon = ICONS[tab.id]
  return (
    <button
      type="button"
      role="tab"
      id={`agent-board-tab-${tab.id}`}
      data-tab={tab.id}
      aria-selected={selected}
      aria-controls={boardPanelId(tab.id)}
      // Roving tabindex: only the selected tab is a Tab stop; arrows move within.
      tabIndex={selected ? 0 : -1}
      onClick={() => onChange(tab.id)}
      className={`${TAB} ${selected ? TAB_ON : TAB_OFF}`}
    >
      {selected && (
        <span
          aria-hidden
          className="absolute inset-y-1.5 left-0 hidden w-0.5 rounded-full bg-[#e04a3d] md:block"
        />
      )}
      <span
        aria-hidden
        className="grid size-[22px] shrink-0 place-items-center rounded-md"
        style={{
          color: TAB_COLOR[tab.id],
          background: `color-mix(in srgb, ${TAB_COLOR[tab.id]} ${String(TILE_TINT)}%, transparent)`,
        }}
      >
        <Icon size={13} strokeWidth={2} />
      </span>
      <span className="flex-1">{tab.label}</span>
      <TabCounts id={tab.id} badges={badges} />
    </button>
  )
}

/** The board's menu: one grouped list with an icon per section, what needs the owner first. */
export function BoardTabs({ value, onChange, badges }: BoardTabsProps): JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="Agent board"
      aria-orientation="vertical"
      onKeyDown={event => moveFocus(event, onChange)}
      className="flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none] md:flex-col md:gap-5 md:overflow-visible md:pb-0"
    >
      {GROUPS.map(group => {
        const tabs = TABS.filter(t => group.tabs.includes(t.id) && !HIDDEN_TABS.has(t.id))
        if (tabs.length === 0) return null
        return (
          <div key={group.label} role="presentation" className="flex gap-1 md:flex-col md:gap-0.5">
            <p className="hidden px-2.5 pb-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase md:block">
              {group.label}
            </p>
            {tabs.map(tab => (
              <TabButton
                key={tab.id}
                tab={tab}
                selected={tab.id === value}
                badges={badges}
                onChange={onChange}
              />
            ))}
          </div>
        )
      })}
    </div>
  )
}
