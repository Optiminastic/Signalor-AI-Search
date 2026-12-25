/**
 * Splits an agent reply into blocks: section headings, paragraphs, bullet lists
 * and numbered lists. Pure, so the structure is unit tested; the component only
 * decides how each block looks.
 *
 * A heading is a "## " line or a line that is only bold text ("**Waiting for you:**"),
 * which is how the model writes sections when it avoids Markdown headings.
 */

const BULLET = /^\s*[-*•]\s+/
const NUMBERED = /^\s*\d+[.)]\s+/
const HEADING = /^#{1,3}\s+/
const BOLD_LINE = /^\*\*([^*]+)\*\*:?$/
// The backend's Markdown renderer escapes special characters (e.g. "\*"); show them plainly.
const ESCAPED = /\\([\\`*_{}[\]<>#|])/g

export interface Pair {
  label: string
  /** May still contain **bold**. */
  value: string
}

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  /** A Markdown table, or a list whose every item is "Label: value" (then with no head). */
  | { kind: 'table'; head: string[]; rows: string[][] }
  /** A paragraph led by a bold label ("**The gap:** ..."): shown as a callout. */
  | { kind: 'note'; label: string; text: string }

const MAX_LABEL_CHARS = 40
const MAX_LABEL_WORDS = 5
const MIN_TABLE_ROWS = 2

/** A label is a few words, not a sentence. */
function isLabel(label: string): boolean {
  const words = label.split(/\s+/).length
  // A dot inside a name is fine ("Otterly.AI"); one that ends a sentence is not.
  return label.length > 0 && words <= MAX_LABEL_WORDS && !/[.!?](\s|$)|\//.test(label)
}

/** Where the label ends: a colon followed by a space or by closing bold, never "://". */
function labelEnd(body: string): number {
  const match = /:(?=\s|\*\*)/.exec(body)
  return match && match.index <= MAX_LABEL_CHARS + 2 ? match.index : -1
}

/** "Label: value" (the label may be bold, with the colon inside or outside the bold). */
export function toPair(text: string): Pair | null {
  const bold = text.startsWith('**')
  const body = bold ? text.slice(2) : text
  const colon = labelEnd(body)
  if (colon < 1) return null
  const before = body.slice(0, colon)
  let value = body.slice(colon + 1).trim()
  // "**Label:** value" closes its bold after the colon; drop that marker from the value.
  if (bold && !before.endsWith('**') && value.startsWith('**')) value = value.slice(2).trim()
  const label = before.replace(/\*/g, '').trim()
  return value && isLabel(label) ? { label, value } : null
}

function asTable(items: string[]): Pair[] | null {
  const rows = items.map(toPair)
  const all = rows.every((r): r is Pair => r !== null)
  return all && rows.length >= MIN_TABLE_ROWS ? (rows as Pair[]) : null
}

/** Lists of pairs become tables, and bold-led paragraphs become callouts. */
function refine(block: Block): Block {
  if (block.kind === 'ul') {
    const rows = asTable(block.items)
    return rows ? { kind: 'table', head: [], rows: rows.map(r => [r.label, r.value]) } : block
  }
  if (block.kind === 'p' && block.text.startsWith('**')) {
    const pair = toPair(block.text)
    return pair ? { kind: 'note', label: pair.label, text: pair.value } : block
  }
  return block
}

function clean(text: string): string {
  return text.trim().replace(ESCAPED, '$1')
}

function headingOf(line: string): string | null {
  const trimmed = line.trim()
  if (HEADING.test(trimmed)) return clean(trimmed.replace(HEADING, '')).replace(/:$/, '')
  const bold = BOLD_LINE.exec(trimmed)
  return bold ? clean(bold[1]).replace(/:$/, '') : null
}

function addItem(blocks: Block[], kind: 'ul' | 'ol', item: string): void {
  const last = blocks[blocks.length - 1]
  if (last?.kind === kind) last.items.push(item)
  else blocks.push({ kind, items: [item] })
}

const TABLE_ROW = /^\s*\|.*\|\s*$/
const TABLE_RULE = /^[\s|:-]+$/

function cells(line: string): string[] {
  return line.trim().slice(1, -1).split('|').map(clean)
}

/** Consecutive "| a | b |" lines as one table; a "|---|" second line marks the first as the head. */
function tableFrom(lines: string[]): Block {
  const hasHead = lines.length > 1 && TABLE_RULE.test(lines[1])
  const body = lines.filter((line, i) => !(TABLE_RULE.test(line) || (hasHead && i === 0)))
  return { kind: 'table', head: hasHead ? cells(lines[0]) : [], rows: body.map(cells) }
}

/** The text with each run of table lines replaced by one marker line. */
function withTables(text: string): { lines: string[]; tables: Block[] } {
  const lines: string[] = []
  const tables: Block[] = []
  let run: string[] = []
  const flush = (): void => {
    if (run.length === 0) return
    tables.push(tableFrom(run))
    lines.push(`${TABLE_MARK}${String(tables.length - 1)}`)
    run = []
  }
  for (const raw of text.split('\n')) {
    if (TABLE_ROW.test(raw)) run.push(raw)
    else {
      flush()
      lines.push(raw)
    }
  }
  flush()
  return { lines, tables }
}

const TABLE_MARK = '\u0000table:'

/** A Markdown divider line (---, ***, ___). Sections already separate the reply, so it is dropped. */
const RULE = /^([-*_])\1{2,}$/

export function toBlocks(text: string): Block[] {
  const blocks: Block[] = []
  const { lines, tables } = withTables(text)
  for (const raw of lines) {
    if (!raw.trim()) continue
    if (raw.startsWith(TABLE_MARK)) {
      blocks.push(tables[Number(raw.slice(TABLE_MARK.length))])
      continue
    }
    const heading = headingOf(raw)
    if (RULE.test(raw.trim())) continue
    if (heading !== null) blocks.push({ kind: 'h', text: heading })
    else if (BULLET.test(raw)) addItem(blocks, 'ul', clean(raw.replace(BULLET, '')))
    else if (NUMBERED.test(raw)) addItem(blocks, 'ol', clean(raw.replace(NUMBERED, '')))
    else blocks.push({ kind: 'p', text: clean(raw) })
  }
  return blocks.map(refine)
}

export interface Section {
  /** Empty for the opening lines before the first heading. */
  title: string
  blocks: Exclude<Block, { kind: 'h' }>[]
}

/** Blocks grouped under their headings, so each section can be laid out as one unit. */
export function toSections(text: string): Section[] {
  const sections: Section[] = []
  for (const block of toBlocks(text)) {
    if (block.kind === 'h') sections.push({ title: block.text, blocks: [] })
    else if (sections.length === 0) sections.push({ title: '', blocks: [block] })
    else sections[sections.length - 1].blocks.push(block)
  }
  return sections.filter(s => s.title || s.blocks.length > 0)
}
