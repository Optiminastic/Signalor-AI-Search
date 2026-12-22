/**
 * Reads an uploaded plan file (Excel, CSV, Word, text or markdown) into draft
 * deliverables, choosing the reader by file extension.
 */
import { parseCsvRows } from '@/features/catalyst/plan/plan-csv'
import { docxText, xlsxRows } from '@/features/catalyst/plan/plan-import-office'
import {
  gridToDrafts,
  textToDrafts,
  type DraftResult,
} from '@/features/catalyst/plan/plan-import-text'

/** Office files are compressed, so they may be larger than the 1 MB text limit. */
export const PLAN_FILE_MAX_BYTES = 5 * 1024 * 1024
export const EXCEL_ACCEPT = '.xlsx,.csv'
export const WORD_ACCEPT = '.docx,.txt,.md'

/** A message the import panel shows as is. */
export class PlanFileError extends Error {}

function extension(name: string): string {
  return name.toLowerCase().split('.').pop() ?? ''
}

async function bytesOf(file: File): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer())
}

async function readByType(file: File, existing: string[]): Promise<DraftResult> {
  const ext = extension(file.name)
  if (ext === 'xlsx') return gridToDrafts(await xlsxRows(await bytesOf(file)), existing)
  if (ext === 'docx') return textToDrafts(await docxText(await bytesOf(file)), existing)
  if (ext === 'csv') return gridToDrafts(parseCsvRows(await file.text()), existing)
  if (ext === 'txt' || ext === 'md') return textToDrafts(await file.text(), existing)
  if (ext === 'xls' || ext === 'doc') {
    throw new PlanFileError(`Old .${ext} files can't be read. Save it as .${ext}x and try again.`)
  }
  throw new PlanFileError('Choose an Excel (.xlsx, .csv) or Word (.docx) file.')
}

/** Read a plan file into drafts; problems come back as a PlanFileError with a plain message. */
export async function readPlanFile(file: File, existing: string[] = []): Promise<DraftResult> {
  if (file.size > PLAN_FILE_MAX_BYTES) throw new PlanFileError('That file is larger than 5 MB.')
  try {
    return await readByType(file, existing)
  } catch (error) {
    if (error instanceof PlanFileError) throw error
    throw new PlanFileError(
      "Couldn't read that file. Check it opens in Excel or Word and try again.",
    )
  }
}
