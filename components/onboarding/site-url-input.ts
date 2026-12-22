export type Scheme = 'https://' | 'http://'

export const DEFAULT_SCHEME: Scheme = 'https://'

const LEADING_SCHEMES = /^(?:https?:\/\/)+/i
const ANY_SCHEME = /https?:\/\//gi

export interface SiteUrlParts {
  /** The fixed label shown in front of the field. */
  scheme: Scheme
  /** What the person types: the site name and anything after it. */
  host: string
}

/**
 * Splits typed or pasted text into the fixed scheme label and the editable
 * part. Plain text keeps `current`; a pasted full address brings its own scheme,
 * and repeated ones collapse to the last (`https://http://x.com` is `http://x.com`).
 */
export function parseSiteUrlInput(raw: string, current: Scheme = DEFAULT_SCHEME): SiteUrlParts {
  const value = raw.trimStart()
  const lead = value.match(LEADING_SCHEMES)?.[0]
  if (!lead) return { scheme: current, host: value }
  const last = lead.match(ANY_SCHEME)?.pop()?.toLowerCase() as Scheme
  return { scheme: last, host: value.slice(lead.length) }
}

/** True once something has been typed after the scheme. */
export function hasSiteHost(host: string): boolean {
  return host.trim() !== ''
}

/** The full address to submit, or '' while nothing has been typed. */
export function joinSiteUrl({ scheme, host }: SiteUrlParts): string {
  return hasSiteHost(host) ? scheme + host.trim() : ''
}
