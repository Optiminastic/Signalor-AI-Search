'use client'

import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'

import { ICON_TILE } from '@/features/catalyst/components/control-styles'
import { timeAgo } from '@/features/catalyst/notifications'
import { useDismissable } from '@/hooks/useDismissable'
import { useNotifications } from '@/hooks/useNotifications'
import type { AppNotification } from '@/lib/api/notifications'
import { Bell } from '@/lib/icons'

const TILE_ICON = 17

const DOT: Record<AppNotification['kind'], string> = {
  analysis_complete: 'bg-[#2FBE7E]',
  analysis_failed: 'bg-[#e04a3d]',
  task_assigned: 'bg-[#3B82F6]',
}

interface ItemProps {
  item: AppNotification
  onOpen: () => void
}

function NotificationItem({ item, onOpen }: ItemProps): JSX.Element {
  const body = (
    <>
      <span aria-hidden className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT[item.kind]}`} />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-[var(--cat-ink)]">{item.title}</span>
        {item.detail && (
          <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">{item.detail}</span>
        )}
      </span>
      <span className="shrink-0 text-[11px] text-[var(--cat-ink-3)]">{timeAgo(item.at)}</span>
    </>
  )
  const cls =
    'flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-background-secondary-default'
  if (!item.path) return <div className={cls}>{body}</div>
  return (
    <Link href={item.path} onClick={onOpen} className={cls}>
      {body}
    </Link>
  )
}

interface PanelProps {
  items: AppNotification[]
  isError: boolean
  onOpen: () => void
}

function NotificationsPanel({ items, isError, onOpen }: PanelProps): JSX.Element {
  let content: JSX.Element
  if (isError) {
    content = (
      <p className="px-2.5 py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]">
        Couldn&apos;t load notifications. Try again in a minute.
      </p>
    )
  } else if (items.length === 0) {
    content = (
      <p className="px-2.5 py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]">
        You&apos;re all caught up. Finished analyses and tasks assigned to you show here.
      </p>
    )
  } else {
    content = (
      <ul className="flex max-h-[360px] flex-col overflow-y-auto">
        {items.map(item => (
          <li key={item.id}>
            <NotificationItem item={item} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className="bg-background-primary-default absolute top-[calc(100%+4px)] right-0 z-30 w-[340px] rounded-2xl border border-[var(--cat-border-soft)] p-1.5 shadow-lg">
      <p className="px-2.5 pt-1.5 pb-1 text-[13px] font-semibold text-[var(--cat-ink)]">
        Notifications
      </p>
      {content}
    </div>
  )
}

/** The top bar's bell: recent analyses and assigned tasks, with an unread dot. */
export function NotificationsMenu(): JSX.Element {
  const { items, unread, isError, markSeen } = useNotifications()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])
  useDismissable(ref, open, close)

  function toggle(): void {
    if (!open) markSeen()
    setOpen(v => !v)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={unread > 0 ? `Notifications, ${unread} new` : 'Notifications'}
        aria-expanded={open}
        onClick={toggle}
        className={`relative ${ICON_TILE}`}
      >
        <Bell size={TILE_ICON} />
        {unread > 0 && (
          <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#e04a3d] ring-2 ring-[var(--cat-card)]" />
        )}
      </button>
      {open && <NotificationsPanel items={items} isError={isError} onOpen={close} />}
    </div>
  )
}
