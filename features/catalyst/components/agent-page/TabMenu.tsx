'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import {
  groupTabs,
  groupWaiting,
  TAB_ICONS,
  TabCounts,
  type BoardBadges,
  type BoardTab,
  type TabGroup,
} from '@/features/catalyst/components/agent-page/BoardTabs'
import { Check } from '@/lib/icons'

interface TabMenuProps {
  group: TabGroup
  /** The open page; null while the chat is showing. */
  value: BoardTab | null
  badges: BoardBadges
  onChange: (tab: BoardTab) => void
}

const TRIGGER =
  'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d]/60 focus-visible:outline-none'
const TRIGGER_OFF =
  'border-[var(--cat-border)] bg-[var(--cat-card)] text-[var(--cat-ink-2)] hover:border-[var(--cat-control-border)] hover:text-[var(--cat-ink)]'
const TRIGGER_ON =
  'border-[var(--cat-control-border)] bg-[var(--cat-hover)] font-semibold text-[var(--cat-ink)]'
const MENU =
  'cat-agent-enter absolute top-[calc(100%+6px)] left-0 z-30 w-56 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] p-1 shadow-[0_8px_24px_rgba(0,0,0,.14)]'
const ITEM =
  'flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:bg-[var(--cat-hover)] focus-visible:outline-none'

/** Closes the menu on a click outside it or on Escape. */
function useDismiss(open: boolean, close: () => void): React.RefObject<HTMLDivElement | null> {
  const root = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!open) return undefined
    const onDown = (event: PointerEvent): void => {
      if (!root.current?.contains(event.target as Node)) close()
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return root
}

interface ItemsProps extends TabMenuProps {
  onPick: (tab: BoardTab) => void
}

function Items({ group, value, badges, onPick }: ItemsProps): JSX.Element {
  return (
    <>
      {groupTabs(group).map(tab => {
        const Icon = TAB_ICONS[tab.id]
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="menuitemradio"
            aria-checked={selected}
            onClick={() => onPick(tab.id)}
            className={`${ITEM} ${selected ? 'font-semibold text-[var(--cat-ink)]' : ''}`}
          >
            <Icon
              size={15}
              aria-hidden="true"
              className={selected ? 'text-primary-ink' : 'text-[var(--cat-ink-3)]'}
            />
            <span className="flex-1 truncate">{tab.label}</span>
            <TabCounts id={tab.id} badges={badges} />
            {selected && <Check size={14} aria-hidden="true" className="text-primary-ink" />}
          </button>
        )
      })}
    </>
  )
}

function WaitingDot({ count }: { count: number }): JSX.Element | null {
  if (count <= 0) return null
  return (
    <span
      className="bg-primary-strong rounded-sm px-1.5 text-[10.5px] leading-[16px] font-semibold text-white tabular-nums"
      aria-label={`${count} waiting for you`}
    >
      {count}
    </span>
  )
}

/**
 * One group of Workspace pages as a dropdown: the button names the group, or the open
 * page when it is one of the group's, and the menu lists the pages to switch to.
 */
export function TabMenu(props: TabMenuProps): JSX.Element {
  const { group, value, badges, onChange } = props
  const [open, setOpen] = useState(false)
  const root = useDismiss(open, () => setOpen(false))
  const menuId = useId()
  const current = groupTabs(group).find(tab => tab.id === value)
  const pick = (tab: BoardTab): void => {
    setOpen(false)
    onChange(tab)
  }
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(now => !now)}
        className={`${TRIGGER} ${current ? TRIGGER_ON : TRIGGER_OFF}`}
      >
        {current && <span className="font-normal text-[var(--cat-ink-3)]">{group.label}</span>}
        <span>{current ? current.label : group.label}</span>
        {!open && <WaitingDot count={groupWaiting(group, badges)} />}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`text-[var(--cat-ink-3)] transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label={group.label ?? undefined} className={MENU}>
          <Items {...props} onPick={pick} />
        </div>
      )}
    </div>
  )
}
