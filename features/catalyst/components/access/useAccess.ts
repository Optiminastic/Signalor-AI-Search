'use client'

import { accessState, type AccessState } from '@/features/catalyst/access'
import { useSubscription } from '@/hooks/useAccountSettings'

/**
 * How much of a dashboard section this account may see. Visible until the plan has loaded:
 * the server already hides what an unpaid account must not get, so showing the frame early
 * leaks nothing.
 */
export function useAccess(section: string): AccessState {
  const { data } = useSubscription()
  return accessState(data?.access, section)
}
