import type { ComparedAnswer } from '@/lib/api/competitor-analysis'

export const DETAIL_TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'gap', label: 'Prompt gap' },
  { value: 'content', label: 'Their content' },
  { value: 'sources', label: 'Sources' },
  { value: 'audit', label: 'Site audit' },
] as const

export type DetailTab = (typeof DETAIL_TABS)[number]['value']

export function isDetailTab(value: string | null): value is DetailTab {
  return DETAIL_TABS.some(tab => tab.value === value)
}

/** Opens the side panel with the answers behind a number. */
export type ReadAnswers = (title: string, answers: ComparedAnswer[]) => void
