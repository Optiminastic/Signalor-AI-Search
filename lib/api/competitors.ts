import { competitorSchema, type Competitor } from './analyzer'
import { apiDelete, apiPost } from './client'

export interface NewCompetitor {
  name: string
  /** A website or bare domain; the backend adds https:// and validates it. */
  url: string
}

/** POST runs/s/<slug>/competitors/ → adds a competitor the brand keeps on every analysis. */
export async function addCompetitor(slug: string, competitor: NewCompetitor): Promise<Competitor> {
  return competitorSchema.parse(
    await apiPost<unknown>(`/api/analyzer/runs/s/${slug}/competitors/`, competitor),
  )
}

/** DELETE runs/s/<slug>/competitors/<id>/ → removes it now and from later analyses. */
export async function removeCompetitor(slug: string, id: number): Promise<void> {
  await apiDelete<void>(`/api/analyzer/runs/s/${slug}/competitors/${id}/`)
}
