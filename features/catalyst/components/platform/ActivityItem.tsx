'use client'

import type { ActivityEvent } from '@/lib/api/platformActivity'

import { eventText, KIND_COLOR, shortEmail, timeAgo } from './activity-format'

interface ActivityItemProps {
  event: ActivityEvent
  /** Opens the event's brand read-only; absent for sign-ups. */
  onOpen?: (owner: string, slug: string) => void
  /** Full email and wider text on the activity page; shortened in the sidebar. */
  wide?: boolean
}

function ItemBody({ event, wide }: { event: ActivityEvent; wide: boolean }): JSX.Element {
  const { before, brand, after } = eventText(event)
  return (
    <>
      <span
        aria-hidden
        className="mt-[5px] h-2 w-2 shrink-0 rounded-full"
        style={{ background: KIND_COLOR[event.kind] }}
      />
      <span className="min-w-0 text-left">
        <span className={`block text-[var(--cat-ink)] ${wide ? 'text-[13.5px]' : 'text-[12.5px]'}`}>
          {before}
          {brand && <strong className="font-semibold">{brand}</strong>}
          {after}
        </span>
        <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">
          {wide ? event.email : shortEmail(event.email)} · {timeAgo(event.at)}
        </span>
      </span>
    </>
  )
}

const ROW = 'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-1.5 leading-snug'

/** One line of the activity feed: coloured dot, sentence, who and when. */
export function ActivityItem({ event, onOpen, wide = false }: ActivityItemProps): JSX.Element {
  const body = <ItemBody event={event} wide={wide} />
  const brand = event.brand
  if (!onOpen || !brand?.slug) return <div className={ROW}>{body}</div>
  const slug = brand.slug
  return (
    <button
      type="button"
      onClick={() => onOpen(brand.owner_email, slug)}
      title={`Open ${brand.name}`}
      className={`${ROW} cursor-pointer transition-colors hover:bg-[var(--cat-hover)]`}
    >
      {body}
    </button>
  )
}
