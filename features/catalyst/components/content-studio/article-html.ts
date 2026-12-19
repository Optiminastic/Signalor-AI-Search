import { Marked } from 'marked'

const SAFE_URL = /^https?:\/\//i

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
}

/**
 * Markdown → HTML for showing an article. Raw HTML in the text is shown as text,
 * links open in a new tab and only http(s) addresses become links; images are
 * left out (the article only carries image briefs).
 */
const marked = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return escapeHtml(text)
    },
    image({ text }) {
      return escapeHtml(text)
    },
    link({ href, tokens }) {
      const inner = this.parser.parseInline(tokens)
      if (!SAFE_URL.test(href)) return inner
      return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer nofollow">${inner}</a>`
    },
  },
})

export function articleHtml(markdown: string): string {
  return marked.parse(markdown, { async: false })
}
