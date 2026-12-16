'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { usePlatformActivity } from '@/hooks/usePlatformActivity'
import { useIsPlatformViewer, useViewAsActions } from '@/hooks/usePlatformViewer'
import type { ActivityPaging } from '@/lib/api/platformActivity'

import { ActivityItem } from './ActivityItem'
import { ActivityPager } from './ActivityPager'

function Note({ children }: { children: string }): JSX.Element {
  return <p className="px-4 py-8 text-center text-[13px] text-[var(--cat-ink-3)]">{children}</p>
}

function Events(): JSX.Element {
  const [paging, setPaging] = useState<ActivityPaging>({ page: 1, pageSize: 25 })
  const { events, total, isLoading, isError } = usePlatformActivity(paging)
  const { open } = useViewAsActions()
  if (isLoading) return <Note>Loading activity…</Note>
  if (isError) return <Note>Couldn&apos;t load activity. Try again.</Note>
  if (events.length === 0) return <Note>Nothing has happened yet.</Note>
  return (
    <>
      <div className="flex flex-col divide-y divide-[var(--cat-border)] p-2">
        {events.map(event => (
          <div key={`${event.kind}-${event.at}-${event.email}`} className="py-1">
            <ActivityItem event={event} onOpen={open} wide />
          </div>
        ))}
      </div>
      <ActivityPager
        page={paging.page}
        pageSize={paging.pageSize}
        total={total}
        onChange={(page, pageSize) => setPaging({ page, pageSize })}
      />
    </>
  )
}

/** Everything recent across all customers, for Signalor staff. */
export function ActivityView(): JSX.Element {
  if (!useIsPlatformViewer()) return <Note>This page is only for Signalor staff accounts.</Note>
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-[22px] font-semibold text-[var(--cat-ink)]">Activity</h1>
        <p className="mt-1 text-[13px] text-[var(--cat-ink-3)]">
          The latest sign-ups, new brands and analyses across every customer. Updates every 30
          seconds. Click a brand to open it read-only.
        </p>
      </div>
      <Card className="!p-0">
        <Events />
      </Card>
    </div>
  )
}
