/** Bare domain from a URL (no protocol, path or www). */
export function domainOf(url: string): string {
  return url
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/^www\./, '')
}
