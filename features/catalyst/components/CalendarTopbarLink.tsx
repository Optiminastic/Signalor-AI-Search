'use client'

import { IconCalendarFilled } from '@tabler/icons-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { CONTROL_RING } from '@/features/catalyst/components/control-styles'
import { useBrandPath } from '@/hooks/useBrandPath'

/**
 * Calendar in the top bar, beside Agent: the Growth Agent's month plan is reached
 * from here rather than the sidebar. Hidden when no brand is open.
 */
export function CalendarTopbarLink(): JSX.Element | null {
  const brandPath = useBrandPath()
  const pathname = usePathname()
  const href = brandPath('calendar')
  if (href === '/dashboard') return null
  const active = pathname === href
  return (
    <Link
      href={href}
      aria-label="Calendar"
      aria-current={active ? 'page' : undefined}
      className={`inline-flex h-[34px] shrink-0 items-center justify-center gap-2 rounded-md px-3 text-[13px] font-medium transition-colors ${CONTROL_RING} ${
        active
          ? 'bg-[#e04a3d]/[0.08] text-[#e04a3d]'
          : 'bg-background-primary-default hover:bg-background-secondary-default text-[var(--cat-ink)]'
      }`}
    >
      <IconCalendarFilled size={16} className={active ? '' : 'text-[var(--cat-ink-2)]'} />
      <span className="hidden sm:inline">Calendar</span>
    </Link>
  )
}
