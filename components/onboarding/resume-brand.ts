export interface BrandSnapshot {
  orgsResolved: boolean
  projects: ReadonlyArray<ResumableBrand>
  runsResolved: boolean
  /** The latest analysis run, undefined when the brand has never launched one. */
  run: unknown
}

export interface ResumableBrand {
  id: number
  name: string
  url: string
}

/**
 * The brand to resume when someone is sent back into onboarding with one they
 * started but never launched (the dashboard guard does that for a lone brand with
 * no analysis). Null when there is nothing to resume, or when the person is
 * deliberately adding another brand.
 */
export function resumableBrand(brand: BrandSnapshot, isNewBrand: boolean): ResumableBrand | null {
  if (isNewBrand || !brand.orgsResolved || !brand.runsResolved) return null
  const [only, ...others] = brand.projects
  if (!only || others.length > 0 || brand.run !== undefined) return null
  return { id: only.id, name: only.name, url: only.url }
}
