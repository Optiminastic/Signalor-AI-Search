/** Fewest brands an agency can buy. */
export const MIN_BRANDS = 1

/**
 * Most brands the pricing page sells. Mirrors MAX_BRANDS_PER_CHECKOUT in the
 * backend, which clamps again on its own, so this is a convenience, not a gate.
 */
export const MAX_BRANDS = 25

/** A whole number of brands between MIN_BRANDS and MAX_BRANDS. */
export function clampBrands(value: number): number {
  if (!Number.isFinite(value)) return MIN_BRANDS
  return Math.min(MAX_BRANDS, Math.max(MIN_BRANDS, Math.trunc(value)))
}

/** "1 brand" or "3 brands". */
export function brandsLabel(brands: number): string {
  return brands === 1 ? '1 brand' : `${brands} brands`
}

/** The line under the stepper that explains how the total is built. */
export function perBrandCaption(brands: number, unitPrice: string): string {
  return brands === 1 ? `${unitPrice} per brand` : `${brands} brands at ${unitPrice} each`
}
