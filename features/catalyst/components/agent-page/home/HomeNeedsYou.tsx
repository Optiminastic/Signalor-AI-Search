import { CalendarClock, CircleCheck, Plug, UserPlus, Wrench, type LucideIcon } from 'lucide-react'
import Link from 'next/link'

import type { NeedItem, NeedKey } from '@/features/catalyst/components/agent-page/home/home-model'

const ICONS: Record<NeedKey, LucideIcon> = {
  drafts: CircleCheck,
  contacts: UserPlus,
  fixes: Wrench,
  connect: Plug,
}

interface HomeNeedsYouProps {
  items: NeedItem[]
  hrefFor: (item: NeedItem) => string
}

function NeedCard({ item, href }: { item: NeedItem; href: string }): JSX.Element {
  const Icon = ICONS[item.key]
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85 p-3.5 transition-colors hover:border-[var(--cat-ink-3)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
    >
      <span className="text-primary-ink grid size-9 shrink-0 place-items-center rounded-lg bg-[#e04a3d]/10">
        <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          {item.count > 0 && (
            <span className="text-[20px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
              {item.count}
            </span>
          )}
          <span className="text-[13.5px] font-semibold text-[var(--cat-ink)]">{item.title}</span>
        </span>
        <span className="mt-1 block text-[12.5px] leading-snug text-[var(--cat-ink-2)]">
          {item.detail}
        </span>
      </span>
    </Link>
  )
}

/** What needs the owner now, as cards that open the right place; or that nothing does. */
export function HomeNeedsYou({ items, hrefFor }: HomeNeedsYouProps): JSX.Element {
  if (items.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/80 px-4 py-3 text-[13px] text-[var(--cat-ink-2)]">
        <CalendarClock
          size={16}
          strokeWidth={1.8}
          aria-hidden="true"
          className="text-[var(--cat-ink-3)]"
        />
        Nothing needs you right now. The agent is working through this month&apos;s plan.
      </p>
    )
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map(item => (
        <NeedCard key={item.key} item={item} href={hrefFor(item)} />
      ))}
    </div>
  )
}
