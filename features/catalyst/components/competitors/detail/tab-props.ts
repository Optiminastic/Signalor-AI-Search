import type { ReadAnswers } from '@/features/catalyst/components/competitors/detail/detail-tabs'
import type { CompetitorCompare } from '@/lib/api/competitor-analysis'

/** What every tab counted from AI answers gets. */
export interface CompareTabBody {
  data: CompetitorCompare
  onRead: ReadAnswers
}
