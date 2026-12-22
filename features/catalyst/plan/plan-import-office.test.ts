import { deflateRawSync } from 'node:zlib'

import { describe, expect, it } from 'vitest'

import {
  decodeXml,
  documentText,
  docxText,
  sheetRows,
  xlsxRows,
} from '@/features/catalyst/plan/plan-import-office'
import { textToDrafts } from '@/features/catalyst/plan/plan-import-text'
import { readZipText } from '@/lib/zip-read'

/** A minimal zip writer for tests: deflate (or store) each file, then the directory. */
function makeZip(files: Record<string, string>, store = false): Uint8Array {
  const locals: Buffer[] = []
  const entries: Buffer[] = []
  let offset = 0
  for (const [name, text] of Object.entries(files)) {
    const raw = Buffer.from(text)
    const data = store ? raw : deflateRawSync(raw)
    const nameBytes = Buffer.from(name)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(store ? 0 : 8, 8)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(raw.length, 22)
    local.writeUInt16LE(nameBytes.length, 26)
    const entry = Buffer.alloc(46)
    entry.writeUInt32LE(0x02014b50, 0)
    entry.writeUInt16LE(store ? 0 : 8, 10)
    entry.writeUInt32LE(data.length, 20)
    entry.writeUInt32LE(raw.length, 24)
    entry.writeUInt16LE(nameBytes.length, 28)
    entry.writeUInt32LE(offset, 42)
    locals.push(local, nameBytes, data)
    entries.push(entry, nameBytes)
    offset += 30 + nameBytes.length + data.length
  }
  const directory = Buffer.concat(entries)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(Object.keys(files).length, 8)
  end.writeUInt16LE(Object.keys(files).length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return new Uint8Array(Buffer.concat([...locals, directory, end]))
}

const SHARED = `<sst><si><t>Deliverable</t></si><si><t>Pillar</t></si><si><r><t>Fix </t></r><r><t>canonical tags</t></r></si><si><t>Technical</t></si><si><t>Q&amp;A page</t></si></sst>`
const SHEET = `<worksheet><sheetData>
<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
<row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2" t="s"><v>3</v></c></row>
<row r="3"><c r="A3" t="s"><v>4</v></c><c r="C3" t="inlineStr"><is><t>note</t></is></c></row>
<row r="4"/>
</sheetData></worksheet>`

const DOCUMENT = `<w:document><w:body>
<w:p><w:r><w:t>Our 90 day plan:</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/></w:numPr></w:pPr><w:r><w:t>Add HowTo </w:t></w:r><w:r><w:t>schema</w:t></w:r></w:p>
<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Task</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Owner</w:t></w:r></w:p></w:tc></w:tr>
<w:tr><w:tc><w:p><w:r><w:t>Pitch industry podcasts</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Agency</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
</w:body></w:document>`

describe('zip reading', () => {
  it('reads deflated and stored entries, and returns null for a missing one', async () => {
    for (const store of [false, true]) {
      const zip = makeZip({ 'a.txt': 'hello', 'b/c.xml': '<x/>' }, store)
      expect(await readZipText(zip, 'b/c.xml')).toBe('<x/>')
      expect(await readZipText(zip, 'missing.xml')).toBeNull()
    }
  })

  it('rejects something that is not a zip', async () => {
    await expect(
      readZipText(new TextEncoder().encode('not a zip at all, sorry'), 'x'),
    ).rejects.toThrow('not a zip')
  })
})

describe('Excel', () => {
  it('reads shared, rich and inline strings and keeps column gaps', () => {
    const strings = ['Deliverable', 'Pillar', 'Fix canonical tags', 'Technical', 'Q&A page']
    expect(sheetRows(SHEET, strings)).toEqual([
      ['Deliverable', 'Pillar'],
      ['Fix canonical tags', 'Technical'],
      ['Q&A page', '', 'note'],
    ])
  })

  it('reads the first sheet of a real .xlsx zip', async () => {
    const zip = makeZip({ 'xl/sharedStrings.xml': SHARED, 'xl/worksheets/sheet1.xml': SHEET })
    expect((await xlsxRows(zip))[1]).toEqual(['Fix canonical tags', 'Technical'])
  })
})

describe('Word', () => {
  it('turns list paragraphs into bullets and tables into rows', () => {
    expect(documentText(DOCUMENT).split('\n')).toEqual([
      'Our 90 day plan:',
      '- Add HowTo schema',
      '| Task | Owner |',
      '| Pitch industry podcasts | Agency |',
    ])
  })

  it('a .docx becomes deliverables end to end', async () => {
    const text = await docxText(makeZip({ 'word/document.xml': DOCUMENT }))
    expect(textToDrafts(text).rows.map(r => [r.title, r.pillar, r.owner])).toEqual([
      ['Add HowTo schema', 'schema', 'client_dev'],
      ['Pitch industry podcasts', 'off_page', 'agency'],
    ])
  })

  it('decodes named and numeric entities', () => {
    expect(decodeXml('A &amp; B &#8211; C &#x2019;')).toBe('A & B – C ’')
  })
})
