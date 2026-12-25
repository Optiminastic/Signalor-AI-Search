import type { StatusFilter } from '@/features/catalyst/components/agent-page/tools/integrations-model'

/** The search and the connected / not connected switch above the table. */
export interface IntegrationFilter {
  query: string
  status: StatusFilter
}

export const SHOW_ALL: IntegrationFilter = { query: '', status: 'all' }

interface Filterable {
  name: string
  connected: boolean
  /** What it does, searched as well as the name. */
  description?: string
}

/** Whether a row belongs in the table for this search and status. */
export function matchesFilter(item: Filterable, { query, status }: IntegrationFilter): boolean {
  const words = query.trim().toLowerCase()
  const text = `${item.name} ${item.description ?? ''}`.toLowerCase()
  if (words && !text.includes(words)) return false
  if (status === 'all') return true
  return status === 'connected' ? item.connected : !item.connected
}
