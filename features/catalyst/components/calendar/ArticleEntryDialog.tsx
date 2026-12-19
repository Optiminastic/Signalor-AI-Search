'use client'

import Link from 'next/link'
import { useState } from 'react'

import { localDay } from '@/features/catalyst/calendar/article-events'
import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { PLATFORM_LABEL } from '@/features/catalyst/components/content-studio/publish-labels'
import { INPUT } from '@/features/catalyst/components/content-studio/settings-patch'
import { useBrandPath } from '@/hooks/useBrandPath'
import { studioErrorMessage, usePublish } from '@/hooks/useContentStudio'
import type { ArticleCalendarItem } from '@/lib/api/content-calendar'
import type { Platform } from '@/lib/api/content-studio'
import { ExternalLink } from '@/lib/icons'

interface ArticleEntryDialogProps {
  slug: string
  item: ArticleCalendarItem
  onClose: () => void
}

const KIND: Record<ArticleCalendarItem['kind'], string> = {
  planned: 'Planned',
  scheduled: 'Scheduled on your site',
  published: 'Published',
}
const LINK = 'inline-flex items-center gap-1 text-[13px] font-medium text-[#e04a3d] hover:underline'
const GHOST =
  'inline-flex h-[34px] cursor-pointer items-center rounded-md border border-[var(--cat-control-border)] px-3 ' +
  'text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

function whenLine(item: ArticleCalendarItem): string {
  const site = item.platform ? ` on ${PLATFORM_LABEL[item.platform]}` : ''
  if (!item.at) return `${KIND[item.kind]} for ${localDay(item)}. It's written the day before.`
  const at = new Date(item.at).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  return `${KIND[item.kind]}${site}: ${at}`
}

interface MoveProps {
  item: ArticleCalendarItem & { platform: Platform }
  send: ReturnType<typeof usePublish>
}

function MoveControls({ item, send }: MoveProps): JSX.Element {
  const [when, setWhen] = useState('')
  const move = (): void =>
    send.mutate({
      platform: item.platform,
      mode: 'scheduled',
      publish_at: new Date(when).toISOString(),
    })
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="datetime-local"
        aria-label="New publish time"
        className={`${INPUT} max-w-[240px]`}
        value={when}
        onChange={e => setWhen(e.target.value)}
      />
      <button type="button" className={GHOST} disabled={!when || send.isPending} onClick={move}>
        Reschedule
      </button>
      <button
        type="button"
        className={GHOST}
        disabled={send.isPending}
        onClick={() => send.mutate({ platform: item.platform, mode: 'draft' })}
      >
        Make it a draft
      </button>
    </div>
  )
}

/** For a scheduled send: move it to a new time, or take it back to a draft on the site. */
function Reschedule({
  slug,
  item,
}: {
  slug: string
  item: ArticleCalendarItem
}): JSX.Element | null {
  const send = usePublish(slug, item.draft_id)
  if (item.kind !== 'scheduled' || !item.platform) return null
  return (
    <div className="flex flex-col gap-2">
      <MoveControls item={{ ...item, platform: item.platform }} send={send} />
      {send.isError ? (
        <p className="text-[12px] text-[#e04a3d]">{studioErrorMessage(send.error)}</p>
      ) : null}
      {send.isSuccess ? (
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Sent to your site. The calendar updates shortly.
        </p>
      ) : null}
    </div>
  )
}

/** One article on the Calendar: when and where, its links, and changing a scheduled time. */
export function ArticleEntryDialog({ slug, item, onClose }: ArticleEntryDialogProps): JSX.Element {
  const brandPath = useBrandPath()
  const header = <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">{item.title}</h2>
  return (
    <CenterDialog label={item.title} onClose={onClose} header={header}>
      <div className="flex flex-col gap-4 px-5 pb-5">
        <p className="text-[13px] text-[var(--cat-ink-2)]">{whenLine(item)}</p>
        <div className="flex flex-wrap gap-4">
          <Link href={`${brandPath('content')}?article=${item.draft_id}`} className={LINK}>
            Open article
          </Link>
          {item.url ? (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className={LINK}>
              View on site <ExternalLink size={12} />
            </a>
          ) : null}
          {item.edit_url ? (
            <a href={item.edit_url} target="_blank" rel="noopener noreferrer" className={LINK}>
              Edit on site <ExternalLink size={12} />
            </a>
          ) : null}
        </div>
        <Reschedule slug={slug} item={item} />
      </div>
    </CenterDialog>
  )
}
