/** Formatting and labels shared by the Shopping > Insights cards. Pure. */

const COUNT = new Intl.NumberFormat('en-GB')

export function money(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `${COUNT.format(Math.round(value))} ${currency}`
  }
}

export const count = (n: number): string => COUNT.format(n)

/** What kind of source a sales row is, in words. */
export const SOURCE_LABEL: Record<string, string> = {
  ai: 'AI answer',
  placement: 'Signalor link',
  backlink: 'Backlink site',
  search: 'Search',
  referral: 'Other site',
  direct: 'Direct',
}

/** Orders as a share of visits, or "-" when there were no visits. */
export function conversion(orders: number, visits: number): string {
  return visits > 0 ? `${((orders / visits) * 100).toFixed(1)}%` : '-'
}
