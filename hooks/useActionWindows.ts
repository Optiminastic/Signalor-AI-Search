'use client'

import { useQuery } from '@tanstack/react-query'

import type { SignalAction, WindowRow } from '@/features/catalyst/signals/signals-types'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getActionWindows } from '@/lib/api/signals'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'

interface ActionWindows {
  rows: WindowRow[]
  isLoading: boolean
  isError: boolean
}

/** One action's before vs after, loaded when its drawer opens (sample rows in design previews). */
export function useActionWindows(action: SignalAction): ActionWindows {
  const { slug } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'action-windows', slug ?? '', action.id],
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getActionWindows(slug as string, action.id),
  })
  if (DEMO) return { rows: action.windows, isLoading: false, isError: false }
  return { rows: query.data ?? [], isLoading: query.isLoading, isError: query.isError }
}
