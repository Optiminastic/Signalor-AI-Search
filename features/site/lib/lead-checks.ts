// Plain-text and website checks shared by the public lead forms (/contact and
// /contact-sales). They mirror the backend (apps/accounts/lead_checks.py) so a
// person sees what to fix before sending; the backend still enforces each rule.

/** Nobody reads and fills a lead form in under three seconds (matches the backend). */
export const MIN_FILL_MS = 3000

const LINK_RE = /(https?:\/\/|www\.|\[url|<\s*a\s)/gi
const MARKUP_RE = /[<>{}]/
const TAG_RE = /<\s*\/?\s*[a-z]/i
const LETTER_RE = /\p{L}/u
// Labels of letters, digits and inner hyphens, ending in a real-looking TLD
// (letters, or punycode for international domains).
const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)$/i

export function countLinks(text: string): number {
  return text.match(LINK_RE)?.length ?? 0
}

export function hasLetter(text: string): boolean {
  return LETTER_RE.test(text)
}

/** Links or markup characters, which never belong in a name. */
export function looksLikeSpamText(text: string): boolean {
  return countLinks(text) > 0 || MARKUP_RE.test(text)
}

/** HTML-like tags in free text. A lone "<" ("<10 people") is fine. */
export function hasHtmlTag(text: string): boolean {
  return TAG_RE.test(text)
}

/** 'acme.com' or 'https://acme.co.uk/x' with a public-looking domain, not an IP. */
export function isValidWebsite(raw: string): boolean {
  const value = raw.trim()
  if (!value || /\s/.test(value)) return false
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`)
    const isHttp = url.protocol === 'http:' || url.protocol === 'https:'
    return isHttp && DOMAIN_RE.test(url.hostname)
  } catch {
    return false
  }
}
