/**
 * Turns Excel (.xlsx) and Word (.docx) files into rows / text the plan importer reads.
 * Both are zips of XML; only the few elements we need are read, with regexes, so this
 * runs the same in the browser and in tests.
 */
import { readZipText } from '@/lib/zip-read'

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

/** Decode the XML entities Office writes (named and numeric). */
export function decodeXml(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, code: string) => {
    if (code.startsWith('#x') || code.startsWith('#X')) {
      return String.fromCodePoint(parseInt(code.slice(2), 16))
    }
    if (code.startsWith('#')) return String.fromCodePoint(Number(code.slice(1)))
    return ENTITIES[code] ?? whole
  })
}

/** Joined text of every `<tag>` text run inside `xml` (e.g. `t` or `w:t`). */
function runs(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'g')
  return decodeXml([...xml.matchAll(re)].map(m => m[1] ?? '').join(''))
}

function sharedStrings(xml: string | null): string[] {
  if (!xml) return []
  return [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => runs(m[1] ?? '', 't'))
}

/** "C" → 2: the zero-based column of a cell reference like "C7". */
function columnIndex(ref: string): number {
  const letters = /^[A-Z]+/.exec(ref)?.[0] ?? 'A'
  return [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1
}

function cellText(attrs: string, body: string, strings: string[]): string {
  const type = /\bt="(\w+)"/.exec(attrs)?.[1]
  if (type === 'inlineStr') return runs(body, 't')
  const value = decodeXml(/<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? '')
  return type === 's' ? (strings[Number(value)] ?? '') : value
}

/** The first sheet's rows as text cells (blank rows dropped, gaps kept as ''). */
export function sheetRows(sheetXml: string, strings: string[]): string[][] {
  const rows: string[][] = []
  for (const row of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells: string[] = []
    for (const c of (row[1] ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1] ?? ''
      const ref = /\br="([A-Z]+\d+)"/.exec(attrs)?.[1]
      const index = ref ? columnIndex(ref) : cells.length
      while (cells.length < index) cells.push('')
      cells[index] = cellText(attrs, c[2] ?? '', strings).trim()
    }
    if (cells.some(Boolean)) rows.push(cells)
  }
  return rows
}

/** Read an .xlsx file's first sheet. */
export async function xlsxRows(bytes: Uint8Array): Promise<string[][]> {
  const sheet = await readZipText(bytes, 'xl/worksheets/sheet1.xml')
  if (!sheet) throw new Error('no worksheet found')
  return sheetRows(sheet, sharedStrings(await readZipText(bytes, 'xl/sharedStrings.xml')))
}

function paragraphLine(paragraph: string): string {
  const text = runs(paragraph, 'w:t').trim()
  if (!text) return ''
  return paragraph.includes('<w:numPr>') ? `- ${text}` : text
}

function tableLines(table: string): string[] {
  return [...table.matchAll(/<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/g)].map(row => {
    const cells = [...(row[1] ?? '').matchAll(/<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/g)]
    return `| ${cells
      .map(c =>
        runs(c[1] ?? '', 'w:t')
          .trim()
          .replace(/\|/g, '/'),
      )
      .join(' | ')} |`
  })
}

/**
 * A Word document's body as plain text the text importer understands: list paragraphs
 * become "- item" lines and table rows become "| a | b |" lines.
 */
export function documentText(documentXml: string): string {
  const lines: string[] = []
  const blocks = /<w:tbl\b[^>]*>[\s\S]*?<\/w:tbl>|<w:p\b[^>]*>[\s\S]*?<\/w:p>/g
  for (const block of documentXml.matchAll(blocks)) {
    const xml = block[0]
    if (xml.startsWith('<w:tbl')) lines.push(...tableLines(xml))
    else lines.push(paragraphLine(xml))
  }
  return lines.filter(Boolean).join('\n')
}

/** Read a .docx file's body text. */
export async function docxText(bytes: Uint8Array): Promise<string> {
  const doc = await readZipText(bytes, 'word/document.xml')
  if (!doc) throw new Error('no document body found')
  return documentText(doc)
}
