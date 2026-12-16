'use client'

import Link from 'next/link'

import { usePlatformActivity } from '@/hooks/usePlatformActivity'
import { useViewAsActions } from '@/hooks/usePlatformViewer'
import { routes } from '@/lib/routes'

import { ActivityItem } from './ActivityItem'

const SIDEBAR_COUNT = 8

function Header(): JSX.Element {
  return (
    <p className="flex items-center px-2.5 pt-4 pb-1 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase">
      Activity
      <span className="ml-auto flex items-center gap-1 tracking-normal text-[#2f9e5b] normal-case">
        <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2f9e5b]" />
        Live
      </span>
    </p>
  )
}

/** The latest events across all customers, in the staff sidebar. */
export function ActivityFeed(): JSX.Element {
  const { events, isLoading, isError } = usePlatformActivity()
  const { open } = useViewAsActions()
  const note = 'px-2.5 py-1.5 text-[12px] text-[var(--cat-ink-3)]'
  return (
    <section aria-label="Activity across all customers">
      <Header />
      {isLoading && <p className={note}>Loading…</p>}
      {isError && <p className={note}>Couldn&apos;t load activity.</p>}
      {!isLoading && !isError && events.length === 0 && <p className={note}>Nothing yet.</p>}
      {events.slice(0, SIDEBAR_COUNT).map(event => (
        <ActivityItem
          key={`${event.kind}-${event.at}-${event.email}`}
          event={event}
          onOpen={open}
        />
      ))}
      {events.length > 0 && (
        <Link
          href={routes.customerActivity}
          className="mt-1 block rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
        >
          View all activity →
        </Link>
      )}
    </section>
  )
}
