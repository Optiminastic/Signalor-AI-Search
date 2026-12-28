const AROUND = 160

export interface Excerpt {
  before: string
  hit: string
  after: string
}

/** Markdown marks and link addresses say nothing in a short quote. */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*#`|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The words around the first of `terms` in the text; its opening when none is there as written. */
export function excerpt(text: string, terms: string[]): Excerpt {
  const words = plain(text)
  const lower = words.toLowerCase()
  const found = terms
    .filter(Boolean)
    .map(term => ({ at: lower.indexOf(term.toLowerCase()), size: term.length }))
    .find(({ at }) => at >= 0)
  if (!found) {
    const cut = words.length > 2 * AROUND
    return { before: words.slice(0, 2 * AROUND) + (cut ? '…' : ''), hit: '', after: '' }
  }
  const start = Math.max(0, found.at - AROUND)
  const end = found.at + found.size
  const before = words.slice(start, found.at)
  const after = words.slice(end, end + AROUND)
  return {
    before: start > 0 ? `…${before.replace(/^\S*\s/, '')}` : before,
    hit: words.slice(found.at, end),
    after: end + AROUND < words.length ? `${after.replace(/\s\S*$/, '')}…` : after,
  }
}
