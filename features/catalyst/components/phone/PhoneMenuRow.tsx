'use client'

import Link from 'next/link'

import { useAccess } from '@/features/catalyst/components/access/useAccess'
import type { PhonePage } from '@/features/catalyst/phone-pages'
import { Lock } from '@/lib/icons'
import { cn } from '@/lib/utils'

interface PhoneMenuRowProps {
  page: PhonePage
  href: string
  /** The page that is open now. */
  active?: boolean
  onOpen: () => void
}

/** One page in the menu, like a row of the desktop sidebar but tall enough to tap. */
export function PhoneMenuRow({ page, href, active, onOpen }: PhoneMenuRowProps): JSX.Element {
  const state = useAccess(page.section ?? '')
  const Icon = page.icon
  return (
    <Link
      href={href}
      onClick={onOpen}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-[42px] items-center gap-3 rounded-lg px-2.5 text-[15px]',
        active
          ? 'bg-[var(--cat-card)] font-semibold text-[var(--cat-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-[var(--cat-card-border)]'
          : 'font-medium text-[var(--cat-ink-2)] active:bg-[var(--cat-hover)]',
      )}
    >
      <Icon
        size={19}
        className={cn('shrink-0', active ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]')}
        aria-hidden
      />
      <span className="min-w-0 flex-1 truncate">{page.label}</span>
      {state === 'blurred' && (
        <span className="text-[12px] font-medium text-[var(--cat-ink-3)]">First 3 free</span>
      )}
      {state === 'locked' && (
        <>
          <Lock size={14} className="text-[var(--cat-ink-3)]" aria-hidden />
          <span className="sr-only">Locked, needs a plan</span>
        </>
      )}
    </Link>
  )
}
