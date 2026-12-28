import type { CreditEntry } from '@/lib/api/credits'

export interface CreditSource {
  label: string
  href: string
}

/** The page that shows what caused a change; null for credits added by our team. */
export function creditSource(entry: CreditEntry): CreditSource | null {
  if (entry.order?.brand_slug) {
    const href = `/dashboard/${entry.order.brand_slug}/backlinks?tab=marketplace&view=orders`
    return { label: 'Order', href }
  }
  if (entry.payment_id) {
    return {
      label: 'Invoice',
      href: `/settings/billing?payment=${encodeURIComponent(entry.payment_id)}`,
    }
  }
  return null
}

/** The line under a change: the order it paid for, else the note saved with it. */
export function creditStory(entry: CreditEntry): string {
  const { order } = entry
  if (!order) return entry.note
  const brand = order.brand_name ? ` for ${order.brand_name}` : ''
  return `Order #${order.id}${brand}, ${order.domain}. ${order.status}`
}
