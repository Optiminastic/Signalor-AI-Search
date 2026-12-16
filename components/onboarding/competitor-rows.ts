/** One competitor as the profile form edits it. */
export interface CompetitorRow {
  name: string
  url: string
}

const FIELD_SEPARATOR = ', '

/**
 * The competitors field is one "Name, website" line per competitor.
 * Lines are kept untrimmed so a row being typed (trailing space, still blank)
 * survives the round trip; `toSections` trims them when the profile is saved.
 */
export function parseCompetitorRows(value: string): CompetitorRow[] {
  if (!value) return []
  return value.split('\n').map(line => {
    const comma = line.indexOf(',')
    if (comma === -1) return { name: line, url: '' }
    return { name: line.slice(0, comma), url: line.slice(comma + 1).replace(/^ /, '') }
  })
}

export function serializeCompetitorRows(rows: CompetitorRow[]): string {
  return rows.map(({ name, url }) => (url ? `${name}${FIELD_SEPARATOR}${url}` : name)).join('\n')
}
