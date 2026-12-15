import {
  ArrowRight,
  CircleCheck,
  Plug,
  Sparkles,
  UserPlus,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'

import type { NeedItem, NeedKey } from '@/features/catalyst/components/agent-page/home/home-model'

const ICONS: Record<NeedKey, LucideIcon> = {
  drafts: CircleCheck,
  contacts: UserPlus,
  fixes: Wrench,
  connect: Plug,
}

// One even row for up to three cards; four make a 2 by 2 grid until there's room for a row.
const GRID: Record<number, string> = {
  1: 'grid gap-2.5',
  2: 'grid gap-2.5 sm:grid-cols-2',
  3: 'grid gap-2.5 sm:grid-cols-3',
  4: 'grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4',
}

const CARD =
  'group flex w-full flex-col rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85 p-4 text-left transition-[border-color,background-color,box-shadow] hover:border-[#e04a3d]/40 hover:bg-[var(--cat-content)] hover:shadow-[0_4px_16px_rgba(16,24,40,.06)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

interface HomeNeedsYouProps {
  items: NeedItem[]
  /** A link for the card, or null when it opens something on this screen instead. */
  hrefFor: (item: NeedItem) => string | null
  onOpen: (item: NeedItem) => void
}

function NeedCardBody({ item }: { item: NeedItem }): JSX.Element {
  const Icon = ICONS[item.key]
  return (
    <>
      <span className="flex items-start justify-between">
        <span className="text-primary-ink grid size-8 place-items-center rounded-lg bg-[#e04a3d]/10">
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
        </span>
        {item.count > 0 && (
          <span className="text-[24px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
            {item.count}
          </span>
        )}
      </span>
      <span className="mt-3 text-[13.5px] font-semibold text-[var(--cat-ink)]">{item.title}</span>
      <span className="mt-0.5 text-[12.5px] leading-snug text-[var(--cat-ink-2)]">
        {item.detail}
      </span>
      <span className="text-primary-ink mt-auto flex items-center gap-1 pt-3 text-[12.5px] font-medium">
        {item.cta}
        <ArrowRight
          size={13}
          strokeWidth={2.2}
          aria-hidden="true"
          className="transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </>
  )
}

interface NeedCardProps {
  item: NeedItem
  href: string | null
  onOpen: (item: NeedItem) => void
}

function NeedCard({ item, href, onOpen }: NeedCardProps): JSX.Element {
  if (href === null) {
    return (
      <button type="button" onClick={() => onOpen(item)} className={CARD}>
        <NeedCardBody item={item} />
      </button>
    )
  }
  return (
    <Link href={href} className={CARD}>
      <NeedCardBody item={item} />
    </Link>
  )
}

/** What needs the owner now, as cards that open the right place; or that nothing does. */
export function HomeNeedsYou({ items, hrefFor, onOpen }: HomeNeedsYouProps): JSX.Element {
  if (items.length === 0) {
    return (
      <p className="flex items-center gap-2.5 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85 px-4 py-3.5 text-[13px] text-[var(--cat-ink-2)]">
        <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" className="text-success" />
        You&apos;re all caught up. The agent is working through this month&apos;s plan.
      </p>
    )
  }
  return (
    <div className={GRID[Math.min(items.length, 4)]}>
      {items.map(item => (
        <NeedCard key={item.key} item={item} href={hrefFor(item)} onOpen={onOpen} />
      ))}
    </div>
  )
}
