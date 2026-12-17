/** Formatting for an agent-written page: the parts above the body and the copied page. */
import type { ContentDraft } from '@/lib/api/content-drafts'

const LOCALE = 'en-US'
const compact = new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 })

export function formatVolume(volume: number | null): string {
  return volume === null ? '—' : `${compact.format(volume)}/mo`
}

export function formatDay(iso: string | null): string | null {
  if (!iso) return null
  return new Date(iso).toLocaleDateString(LOCALE, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** GitHub-style heading anchor, matching the backend's Contents links. */
export function anchor(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

/** The whole page as Markdown: title, byline and dates (only what's real), then the body. */
export function pageMarkdown(draft: ContentDraft, title: string, body: string): string {
  const lines = [`# ${title}`, '']
  if (draft.author) {
    lines.push(`By ${draft.author.name}${draft.author.bio ? ` · ${draft.author.bio}` : ''}`, '')
  }
  const published = formatDay(draft.published_at)
  if (published)
    lines.push(`Published ${published} · Last updated ${formatDay(draft.updated_at)}`, '')
  return `${lines.join('\n')}\n${body.trim()}\n`
}
