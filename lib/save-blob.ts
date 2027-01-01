/** Safari on a phone reads the file a moment after the click, so the address must outlive it. */
const KEEP_MS = 60_000

/** Hands the browser a file to download. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), KEEP_MS)
}
