export const URL_PREFIX = 'https://'

const SCHEME = /^https?:\/\//i
const REPEATED_SCHEMES = /^(?:https?:\/\/)+/i

/**
 * Keeps the site field a valid "scheme + host" string while the user edits it.
 *
 * - Backspacing into the prefix (or clearing the field) puts `https://` back.
 * - A pasted address that has no scheme gets `https://` in front.
 * - A pasted full address onto the prefilled prefix collapses to one scheme, the
 *   last one, so `https://http://x.com` becomes `http://x.com`.
 */
export function normalizeSiteUrlInput(raw: string): string {
  const value = raw.trimStart()
  if (value === '' || URL_PREFIX.startsWith(value.toLowerCase())) return URL_PREFIX

  const schemes = value.match(REPEATED_SCHEMES)?.[0]
  if (schemes) {
    const last = schemes.match(/https?:\/\//gi)?.pop() ?? URL_PREFIX
    return last + value.slice(schemes.length)
  }
  return SCHEME.test(value) ? value : URL_PREFIX + value
}

/** True once something follows the scheme; the bare prefix does not count. */
export function hasSiteHost(value: string): boolean {
  return value.replace(SCHEME, '').trim() !== ''
}
