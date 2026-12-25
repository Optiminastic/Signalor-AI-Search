'use client'

import { ChevronDown } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'

import { YELLOW } from '@/features/catalyst/constants'
import {
  BarChart3,
  Blocks,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  FileText,
  Gauge,
  Globe,
  LayoutGrid,
  Lightbulb,
  MapPin,
  MessageSquareText,
  MessagesSquare,
  PenLine,
  Play,
  Zap,
  type LucideIcon,
} from '@/lib/icons'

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
  | 'memory'
  | 'report'
  | 'integrations'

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
  /** The open tab; null while the chat is showing, so no tab is marked. */
  value: BoardTab | null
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
  { id: 'memory', label: 'Memory' },
  { id: 'report', label: 'Weekly report' },
  { id: 'integrations', label: 'Integrations' },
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

/**
 * The menu's groups, most important first; a tab not listed here is not shown.
 * The first group has no heading: the two pages everyone opens sit at the top.
 */
const GROUPS: { label: string | null; tabs: BoardTab[] }[] = [
  { label: null, tabs: ['overview', 'approvals'] },
  { label: 'Content', tabs: ['articles', 'guest', 'social', 'business'] },
  { label: 'Results', tabs: ['prompts', 'indexing', 'tracking', 'keywords'] },
  { label: 'Agent', tabs: ['activity', 'runs', 'brain', 'memory', 'report', 'integrations'] },
]

/** The app's own filled icon set, the same family as the dashboard's sidebar. */
const ICONS: Record<BoardTab, LucideIcon> = {
  overview: LayoutGrid,
  approvals: CheckCircle2,
  articles: FileText,
  guest: PenLine,
  social: MessageSquareText,
  business: MapPin,
  prompts: MessagesSquare,
  indexing: Globe,
  tracking: BarChart3,
  keywords: Gauge,
  activity: Zap,
  runs: Play,
  brain: Lightbulb,
  memory: Bookmark,
  report: CalendarDays,
  integrations: Blocks,
}

// The selected tab is a soft fill with an accent bar on its leading edge. Keyboard focus
// is an inset ring, so a focused tab never looks like an outlined button.
const TAB =
  'relative flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-left text-[13px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d]/60 focus-visible:outline-none focus-visible:ring-inset w-full'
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
        <span aria-hidden className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-[#e04a3d]" />
      )}
      <Icon
        size={16}
        aria-hidden="true"
        className={`shrink-0 ${selected ? 'text-primary-ink' : 'text-[var(--cat-ink-3)]'}`}
      />
      <span className="flex-1">{tab.label}</span>
      <TabCounts id={tab.id} badges={badges} />
    </button>
  )
}

interface GroupProps extends Pick<BoardTabsProps, 'value' | 'onChange' | 'badges'> {
  group: (typeof GROUPS)[number]
  open: boolean
  onToggle: () => void
}

/** One section of the menu: its heading folds the pages under it away and back. */
function Group({ group, open, onToggle, value, onChange, badges }: GroupProps): JSX.Element | null {
  const tabs = TABS.filter(t => group.tabs.includes(t.id) && !HIDDEN_TABS.has(t.id))
  if (tabs.length === 0) return null
  return (
    <div role="presentation" className="flex flex-col gap-0.5">
      {group.label && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex h-7 w-full items-center justify-between rounded-md px-2.5 text-[12px] text-[var(--cat-ink-3)] hover:text-[var(--cat-ink-2)] focus-visible:ring-2 focus-visible:ring-[#e04a3d]/60 focus-visible:outline-none focus-visible:ring-inset"
        >
          {group.label}
          <ChevronDown
            size={13}
            aria-hidden="true"
            className={`transition-transform duration-150 motion-reduce:transition-none ${open ? '' : '-rotate-90'}`}
          />
        </button>
      )}
      {open &&
        tabs.map(tab => (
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
}

/** A group with no heading cannot be folded; the others are open unless folded. */
function stays(group: (typeof GROUPS)[number], folded: ReadonlySet<string>): boolean {
  return group.label === null || !folded.has(group.label)
}

/** The Workspace menu: grouped pages, what needs the owner first; each group folds. */
export function BoardTabs({ value, onChange, badges }: BoardTabsProps): JSX.Element {
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set())
  const toggle = (label: string): void =>
    setFolded(now => {
      const next = new Set(now)
      if (!next.delete(label)) next.add(label)
      return next
    })
  return (
    <div
      role="tablist"
      aria-label="Workspace"
      aria-orientation="vertical"
      onKeyDown={event => moveFocus(event, onChange)}
      className="flex flex-col gap-3"
    >
      {GROUPS.map(group => (
        <Group
          key={group.label ?? 'top'}
          group={group}
          // The group holding the open page never hides it.
          open={stays(group, folded) || (value !== null && group.tabs.includes(value))}
          onToggle={() => toggle(group.label ?? '')}
          {...{ value, onChange, badges }}
        />
      ))}
    </div>
  )
}
