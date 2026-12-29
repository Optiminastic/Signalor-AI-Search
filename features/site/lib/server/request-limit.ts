import 'server-only'

/**
 * A small per-visitor limit for the free tools. It lives in this server's memory, so it
 * slows down one busy visitor; it is not a guard against a spread-out attack.
 */

const MAX_VISITORS = 5000

export interface RequestLimit {
  max: number
  windowMs: number
}

/** Returns a check that is true while the visitor is within the limit. */
export function requestLimit({ max, windowMs }: RequestLimit): (headers: Headers) => boolean {
  const visits = new Map<string, { count: number; until: number }>()
  return headers => {
    const now = Date.now()
    const visitor = headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const visit = visits.get(visitor)
    if (visit && visit.until > now) {
      visit.count += 1
      return visit.count <= max
    }
    if (visits.size >= MAX_VISITORS) visits.clear()
    visits.set(visitor, { count: 1, until: now + windowMs })
    return true
  }
}
