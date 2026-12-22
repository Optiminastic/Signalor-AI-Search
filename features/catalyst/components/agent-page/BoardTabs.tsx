import {
  Activity,
  Building2,
  CircleCheck,
  FileText,
  Globe,
  MessageSquareText,
  MessagesSquare,
  PenLine,
  Play,
  Search,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import type { KeyboardEvent } from 'react'

import { YELLOW } from '@/features/catalyst/constants'

export type BoardTab =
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
  { id: 'activity', label: 'Activity' },
  { id: 'articles', label: 'Articles' },
  { id: 'guest', label: 'Guest posts' },
  { id: 'prompts', label: 'Prompts' },
  { id: 'business', label: 'Google Business' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'indexing', label: 'Indexing' },
  { id: 'runs', label: 'Runs' },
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
  { label: 'Needs you', tabs: ['approvals'] },
  { label: 'Content', tabs: ['articles', 'guest', 'social', 'business'] },
  { label: 'Results', tabs: ['tracking', 'prompts', 'indexing', 'keywords'] },
  { label: 'Agent', tabs: ['activity', 'runs'] },
]

const ICONS: Record<BoardTab, LucideIcon> = {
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
  business: Building2,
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
      className={`flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2 text-left text-[13px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none ${
        selected
          ? 'bg-[var(--cat-hover)] font-semibold text-[var(--cat-ink)]'
          : 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'
      }`}
    >
      <Icon size={15} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
      <span className="flex-1">{tab.label}</span>
      {tab.id === 'approvals' && <TabBadges badges={badges} />}
      {tab.id === 'articles' && (
        <CountBadge count={badges.articles} label="article drafts to review" />
      )}
      {tab.id === 'guest' && (
        <CountBadge count={badges.guest} label="guest posts waiting for you" />
      )}
      {tab.id === 'keywords' && <CountBadge count={badges.keywords} label="new keyword gaps" />}
      {tab.id === 'social' && <CountBadge count={badges.social} label="post drafts to review" />}
      {tab.id === 'business' && (
        <CountBadge count={badges.business} label="business listing to create" />
      )}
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
      className="flex flex-col gap-4"
    >
      {GROUPS.map(group => {
        const tabs = TABS.filter(t => group.tabs.includes(t.id) && !HIDDEN_TABS.has(t.id))
        if (tabs.length === 0) return null
        return (
          <div key={group.label} role="presentation" className="flex flex-col gap-0.5">
            <p className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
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
