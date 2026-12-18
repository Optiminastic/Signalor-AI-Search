interface BrandSnapshot {
  orgsResolved: boolean
  projects: ReadonlyArray<{ url: string }>
  runsResolved: boolean
  /** The latest analysis run, undefined when the brand has never launched one. */
  run: unknown
}

/**
 * The site address to prefill when someone is sent back into onboarding with a
 * brand they started but never launched (the dashboard guard does that for a lone
 * brand with no analysis). Empty when there is nothing to resume, or when the
 * person is deliberately adding another brand.
 */
export function resumableBrandUrl(brand: BrandSnapshot, isNewBrand: boolean): string {
  if (isNewBrand || !brand.orgsResolved || !brand.runsResolved) return ''
  const [only, ...others] = brand.projects
  if (!only || others.length > 0 || brand.run !== undefined) return ''
  return only.url
}
