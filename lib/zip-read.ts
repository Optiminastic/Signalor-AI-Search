/**
 * Reads one text file out of a zip archive (.xlsx and .docx are zips of XML) with the
 * platform's DecompressionStream, so no zip library is needed. Supports the two
 * methods Office uses: stored (0) and deflate (8).
 */

const END_OF_DIRECTORY = 0x06054b50
const DIRECTORY_ENTRY = 0x02014b50
const LOCAL_HEADER = 0x04034b50
const END_RECORD_SIZE = 22
const MAX_COMMENT = 0xffff
const STORED = 0
const DEFLATE = 8
/** Refuse to inflate more than this per file (guards against zip bombs). */
export const ZIP_MAX_INFLATED = 20 * 1024 * 1024

function findEndRecord(view: DataView): number {
  const stop = Math.max(0, view.byteLength - END_RECORD_SIZE - MAX_COMMENT)
  for (let i = view.byteLength - END_RECORD_SIZE; i >= stop; i--) {
    if (view.getUint32(i, true) === END_OF_DIRECTORY) return i
  }
  throw new Error('not a zip file')
}

interface Entry {
  method: number
  size: number
  localOffset: number
}

function findEntry(bytes: Uint8Array, path: string): Entry | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const end = findEndRecord(view)
  const count = view.getUint16(end + 10, true)
  let at = view.getUint32(end + 16, true)
  const decoder = new TextDecoder()
  for (let n = 0; n < count && view.getUint32(at, true) === DIRECTORY_ENTRY; n++) {
    const nameLength = view.getUint16(at + 28, true)
    const name = decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength))
    if (name === path) {
      return {
        method: view.getUint16(at + 10, true),
        size: view.getUint32(at + 20, true),
        localOffset: view.getUint32(at + 42, true),
      }
    }
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
  }
  return null
}

function entryData(bytes: Uint8Array, entry: Entry): Uint8Array {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const at = entry.localOffset
  if (view.getUint32(at, true) !== LOCAL_HEADER) throw new Error('broken zip entry')
  const start = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true)
  return bytes.subarray(start, start + entry.size)
}

async function inflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data.slice()])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'))
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > ZIP_MAX_INFLATED) {
      await reader.cancel()
      throw new Error('zip entry is too large')
    }
    chunks.push(value)
  }
  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.byteLength
  }
  return out
}

/** The file at `path` inside the zip as text, or null when it isn't there. */
export async function readZipText(bytes: Uint8Array, path: string): Promise<string | null> {
  const entry = findEntry(bytes, path)
  if (!entry) return null
  const data = entryData(bytes, entry)
  if (entry.method === STORED) return new TextDecoder().decode(data)
  if (entry.method !== DEFLATE) throw new Error('unsupported zip compression')
  return new TextDecoder().decode(await inflate(data))
}
