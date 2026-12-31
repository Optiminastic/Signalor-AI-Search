import type { ScheduleFrequency } from '@/lib/api/schedule'

export interface ScheduleOption {
  value: ScheduleFrequency
  label: string
}

/** The cadences a brand can choose: a re-scan and its report every 7, 28 or 90 days. */
const CHOICES: ScheduleOption[] = [
  { value: 'weekly', label: 'Every 7 days' },
  { value: 'four_weeks', label: 'Every 4 weeks (28 days)' },
  { value: 'quarterly', label: 'Every 90 days' },
]

const MONTHLY: ScheduleOption = { value: 'monthly', label: 'Monthly (30 days)' }

/**
 * The choices for the schedule picker. Monthly is no longer offered, but a brand already on it
 * still shows it so the picker never claims a different cadence than the one that runs.
 */
export function scheduleOptions(current: ScheduleFrequency): ScheduleOption[] {
  return current === 'monthly' ? [...CHOICES, MONTHLY] : CHOICES
}
