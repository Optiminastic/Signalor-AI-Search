'use client'

import { useQuery } from '@tanstack/react-query'

import { SAMPLE_SALES } from '@/features/catalyst/signals/sales-sample'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getSales, type Sales } from '@/lib/api/signals'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'

export interface ShoppingInsights {
  /** Null when the brand has no tracker sending visits yet. */
  sales: Sales | null
  isSample: boolean
  isLoading: boolean
  isError: boolean
}

/** Shopping > Insights: what tracked visits turned into. Sample data in design previews. */
export function useShoppingInsights(): ShoppingInsights {
  const { slug, isLoading: projectLoading } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'shopping-insights', slug ?? ''],
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getSales(slug as string),
  })
  if (DEMO) return { sales: SAMPLE_SALES, isSample: true, isLoading: false, isError: false }
  return {
    sales: query.data ?? null,
    isSample: false,
    isLoading: projectLoading || query.isLoading,
    isError: query.isError,
  }
}
