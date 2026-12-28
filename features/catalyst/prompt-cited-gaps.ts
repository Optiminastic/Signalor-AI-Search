// The pages one prompt's answers use as sources that don't mention the brand. Whether a page
// mentions it comes from the AI readiness check, which opened the pages AI uses most. Pure.

import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import type { CitedPage } from '@/lib/api/geo-pillars'

export interface PromptGap {
  page: CitedPage
  /** This prompt's answers that use the page, and the engines that gave them. */
  answers: number
  engines: string[]
}

/** One key per page, as the backend makes them: no www, fragment, tracking or end slash. */
export function pageKey(url: string): string {
  try {
    const { hostname, pathname, searchParams } = new URL(url)
    const query = [...searchParams].filter(([k]) => !k.toLowerCase().startsWith('utm_'))
    const tail = query.length ? `?${new URLSearchParams(query).toString()}` : ''
    return `${hostname.replace(/^www\./, '')}${pathname.replace(/\/+$/, '')}${tail}`
  } catch {
    return url
  }
}

function usesPage(result: PromptEngineResult, key: string): boolean {
  return result.citations.some(c => pageKey(c.url) === key)
}

/** Most used first. */
export function promptGaps(pages: CitedPage[], answers: PromptEngineResult[]): PromptGap[] {
  return pages
    .map(page => {
      const key = pageKey(page.url)
      const using = answers.filter(r => usesPage(r, key))
      return { page, answers: using.length, engines: [...new Set(using.map(r => r.engineLabel))] }
    })
    .filter(gap => gap.answers > 0)
    .sort((a, b) => b.answers - a.answers)
}
