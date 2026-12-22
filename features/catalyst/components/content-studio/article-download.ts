import { articleHtml } from './article-html'

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'article'
  )
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
}

/** A standalone HTML page for sites we can't publish to directly (paste or upload it). */
export function articlePage(title: string, description: string, markdown: string): string {
  return [
    '<!doctype html>',
    '<html><head><meta charset="utf-8">',
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    '</head><body>',
    `<h1>${escapeHtml(title)}</h1>`,
    articleHtml(markdown),
    '</body></html>',
  ].join('\n')
}

/** Save `text` as a file in the browser. */
export function downloadArticle(title: string, ext: 'md' | 'html', text: string): void {
  downloadFile(`${slugify(title)}.${ext}`, ext === 'md' ? 'text/markdown' : 'text/html', text)
}

/** Save `text` under `filename` in the browser. */
export function downloadFile(filename: string, type: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
