/**
 * The client's email on the Plan tab: who gets told when a deliverable is shared.
 * It is remembered per brand in this browser, so it is typed once.
 */
const KEY_PREFIX = 'signalor.plan.clientEmail.'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isClientEmail(value: string): boolean {
  return EMAIL.test(value.trim())
}

export function loadClientEmail(slug: string): string {
  try {
    return globalThis.localStorage.getItem(KEY_PREFIX + slug) ?? ''
  } catch {
    return ''
  }
}

/** Saves the address, or forgets it when empty. Storage can be blocked; that is fine. */
export function saveClientEmail(slug: string, email: string): void {
  try {
    if (email) globalThis.localStorage.setItem(KEY_PREFIX + slug, email)
    else globalThis.localStorage.removeItem(KEY_PREFIX + slug)
  } catch {
    // Private mode or blocked storage: the field still works for this visit.
  }
}
