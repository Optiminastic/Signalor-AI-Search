/** One product or service as the profile form edits it, with its page on the brand's website. */
export interface ProductRow {
  name: string
  url: string
}

/** A tab, not a comma: product names have commas ("Environment, Sustainability and Governance"). */
const FIELD_SEPARATOR = '\t'

/** The products field is one line per product. Lines stay untrimmed so a row being typed survives. */
export function parseProductRows(value: string): ProductRow[] {
  if (!value) return []
  return value.split('\n').map(line => {
    const [name = '', url = ''] = line.split(FIELD_SEPARATOR)
    return { name, url }
  })
}

export function serializeProductRows(rows: ProductRow[]): string {
  return rows.map(({ name, url }) => (url ? `${name}${FIELD_SEPARATOR}${url}` : name)).join('\n')
}

/** Whether another product fits. `max` is null when the plan has no limit. */
export function canAddProduct(count: number, max: number | null): boolean {
  return max === null || count < max
}

/** A typed address as a web link. Always http(s), so it is safe to open. */
export function productHref(url: string): string {
  const typed = url.trim()
  if (!typed) return ''
  return /^https?:\/\//i.test(typed) ? typed : `https://${typed.replace(/^\/+/, '')}`
}

/** A link as people read it: without "https://", "www." or a closing slash. */
export function shortUrl(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '')
}

/** The saved names and links as rows; a name without a link keeps an empty one. */
export function toProductRows(names: string[], links: unknown): ProductRow[] {
  const byName = links && typeof links === 'object' ? (links as Record<string, unknown>) : {}
  return names.map(name => {
    const url = Object.hasOwn(byName, name) ? byName[name] : ''
    return { name, url: typeof url === 'string' ? url : '' }
  })
}

/** The rows as they are saved. A link without a name is named after its address. */
export function fromProductRows(rows: ProductRow[]): {
  products: string[]
  product_links: Record<string, string>
} {
  const named = rows
    .map(row => ({ name: row.name.trim() || shortUrl(row.url), url: productHref(row.url) }))
    .filter(row => row.name)
  return {
    products: [...new Set(named.map(row => row.name))],
    product_links: Object.fromEntries(
      named.filter(row => row.url).map(row => [row.name, row.url] as const),
    ),
  }
}
