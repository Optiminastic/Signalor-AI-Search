'use client'

import type { Brand } from '@/features/catalyst/brands-data'
import { useBrandSchedule } from '@/hooks/useBrandSettings'
import type { ScheduleFrequency } from '@/lib/api/schedule'

import { scheduleOptions } from './schedule-options'

const INPUT =
  'h-9 w-full rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] outline-none disabled:opacity-60'

interface BrandScheduleFieldProps {
  brand: Brand
}

function nextRunLine(nextRunAt: string | null, paused: boolean): string {
  if (paused) return 'Paused: no scheduled analyses run until you resume the brand.'
  if (!nextRunAt) return 'Not scheduled yet: pick how often to re-analyse this brand.'
  const day = new Date(nextRunAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
  return `Next analysis on ${day}.`
}

/** The line under the picker: an error, a loading note, or when the next analysis runs. */
function scheduleNote(s: ReturnType<typeof useBrandSchedule>): string {
  if (s.error) return s.error
  if (s.isLoading) return 'Loading…'
  const paused = s.schedule !== null && !s.schedule.isActive
  return nextRunLine(s.schedule?.nextRunAt ?? null, paused)
}

/** How often the brand is re-analysed, saved as soon as it is changed. */
export function BrandScheduleField({ brand }: BrandScheduleFieldProps): JSX.Element {
  const s = useBrandSchedule(brand)
  const current = s.schedule?.frequency ?? 'weekly'
  return (
    <div>
      <label
        htmlFor="brand-schedule"
        className="mb-1.5 block text-[12px] font-medium text-[var(--cat-ink-2)]"
      >
        Re-analysis and report
      </label>
      <select
        id="brand-schedule"
        className={INPUT}
        value={current}
        disabled={s.isLoading || s.isSaving}
        onChange={e => s.setFrequency(e.target.value as ScheduleFrequency)}
      >
        {scheduleOptions(current).map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <p className={`mt-1.5 text-[12px] ${s.error ? 'text-[#c53f34]' : 'text-[var(--cat-ink-3)]'}`}>
        {scheduleNote(s)}
      </p>
    </div>
  )
}
