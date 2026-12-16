/**
 * "View as customer" for Signalor staff (platform viewers), read-only.
 *
 * While an owner email is set here, every backend request carries the viewer's own
 * login plus `X-View-As-Owner: <owner>`, and any `email` it sends is the owner's. The
 * backend then answers reads as that owner and refuses every change (403), so all
 * dashboard pages show the customer's data without each page knowing about this.
 * Kept per browser tab (sessionStorage), so it ends when the tab closes.
 */

const KEY = 'signalor:view-as-owner'
const listeners = new Set<() => void>()

function storage(): Storage | null {
  return typeof window === 'undefined' ? null : window.sessionStorage
}

/** The customer being viewed, or null in the viewer's own account. */
export function getViewAsOwner(): string | null {
  return storage()?.getItem(KEY) || null
}

/** Start viewing `owner`'s account, or pass null to return to your own. */
export function setViewAsOwner(owner: string | null): void {
  const store = storage()
  if (!store) return
  if (owner) store.setItem(KEY, owner.trim().toLowerCase())
  else store.removeItem(KEY)
  listeners.forEach(listener => listener())
}

export function subscribeViewAs(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const VIEW_AS_HEADER = 'X-View-As-Owner'

interface ViewAsParts {
  params?: Record<string, string | undefined>
  body?: unknown
}

/** Swap any `email` the request sends for the viewed owner's. */
export function asOwner<T extends ViewAsParts>(parts: T, owner: string): T {
  const params =
    parts.params && 'email' in parts.params ? { ...parts.params, email: owner } : parts.params
  const body =
    parts.body &&
    typeof parts.body === 'object' &&
    !Array.isArray(parts.body) &&
    'email' in parts.body
      ? { ...(parts.body as Record<string, unknown>), email: owner }
      : parts.body
  return { ...parts, params, body }
}
