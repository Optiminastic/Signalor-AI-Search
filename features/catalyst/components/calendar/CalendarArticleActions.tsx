'use client'

import { useState } from 'react'

import { DAY_MS, toIso, toUtc } from '@/features/catalyst/calendar/calendar-model'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { CalendarClock, Plus } from '@/lib/icons'

import { PlanArticleDialog } from './PlanArticleDialog'
import { ScheduleArticlesDialog } from './ScheduleArticlesDialog'

interface CalendarArticleActionsProps {
  slug: string
  today: string
}

const GHOST =
  'inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-control-border)] px-3 ' +
  'text-[13px] font-semibold text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'

/** Plan an article for a day, or schedule written ones on the site. */
export function CalendarArticleActions({ slug, today }: CalendarArticleActionsProps): JSX.Element {
  const [open, setOpen] = useState<'plan' | 'schedule' | null>(null)
  const tomorrow = toIso(toUtc(today) + DAY_MS)
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <button type="button" className={GHOST} onClick={() => setOpen('schedule')}>
        <CalendarClock size={15} /> Schedule articles
      </button>
      <PrimaryButton icon={Plus} onClick={() => setOpen('plan')}>
        Plan an article
      </PrimaryButton>
      {open === 'plan' ? (
        <PlanArticleDialog slug={slug} day={tomorrow} onClose={() => setOpen(null)} />
      ) : null}
      {open === 'schedule' ? (
        <ScheduleArticlesDialog slug={slug} day={tomorrow} onClose={() => setOpen(null)} />
      ) : null}
    </div>
  )
}
