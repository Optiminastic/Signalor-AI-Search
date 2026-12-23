import { kindLabel } from '@/features/catalyst/agent-approvals'
import type { AgentAction, ArticleContent, EmailContent } from '@/lib/api/agent-mode-approvals'

/** The type filter above the Approvals list. Follow-ups count as outreach emails. */
export type ApprovalFilter = 'all' | 'email' | 'article' | 'social'
type TypeFilter = Exclude<ApprovalFilter, 'all'>

const LABELS: Record<TypeFilter, string> = {
  email: 'Outreach emails',
  article: 'Articles',
  social: 'Social posts',
}
const ORDER: TypeFilter[] = ['email', 'article', 'social']
const PREVIEW_CHARS = 180

export function filterOf(kind: string): TypeFilter {
  if (kind.includes('article')) return 'article'
  if (kind.includes('social')) return 'social'
  return 'email'
}

export function matchesFilter(filter: ApprovalFilter, kind: string): boolean {
  return filter === 'all' || filterOf(kind) === filter
}

export interface FilterOption {
  key: ApprovalFilter
  label: string
  count: number
}

/**
 * The filters worth showing for these items: "All" plus each type that is present.
 * Empty when only one type exists, since a filter with one choice filters nothing.
 */
export function filterOptions(kinds: string[]): FilterOption[] {
  const present = ORDER.filter(type => kinds.some(kind => filterOf(kind) === type))
  if (present.length < 2) return []
  const count = (type: TypeFilter): number => kinds.filter(k => filterOf(k) === type).length
  return [
    { key: 'all', label: 'All', count: kinds.length },
    ...present.map(type => ({ key: type, label: LABELS[type], count: count(type) })),
  ]
}

/** Markdown marks and extra whitespace removed, cut to a couple of lines. */
function excerpt(text: string): string {
  const plain = text
    .replace(/[#*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return plain.length > PREVIEW_CHARS ? `${plain.slice(0, PREVIEW_CHARS).trimEnd()}…` : plain
}

export interface DraftSummary {
  /** e.g. "Outreach email". */
  type: string
  /** What the draft is: the email's subject, the article's title, or the task's title. */
  title: string
  /** Who or where it goes, e.g. "To a contact at techradar.com". Empty when unknown. */
  destination: string
  /** The start of the draft itself. Empty when the draft can't be shown. */
  preview: string
}

type Shown = Omit<DraftSummary, 'type'>

function emailSummary(content: EmailContent, fallback: string): Shown {
  return {
    title: content.subject || fallback,
    destination: `To a contact at ${content.recipientDomain}`,
    preview: excerpt(content.message ?? content.body),
  }
}

function articleSummary(content: ArticleContent, fallback: string): Shown {
  return {
    title: content.title || fallback,
    destination: content.destination ? `On ${content.destination}` : '',
    preview: excerpt(content.metaDescription || content.answer || content.markdown),
  }
}

function shown(action: AgentAction): Shown {
  const content = action.content
  const fallback = action.task.title
  if (content?.type === 'email') return emailSummary(content, fallback)
  if (content?.type === 'article') return articleSummary(content, fallback)
  if (content?.type === 'social') {
    return {
      title: fallback,
      destination: `Post on ${content.platformLabel}`,
      preview: excerpt(content.text),
    }
  }
  return { title: fallback, destination: '', preview: '' }
}

/** What a draft card shows, taken from the draft's own content. */
export function draftSummary(action: AgentAction): DraftSummary {
  return { type: kindLabel(action.kind), ...shown(action) }
}

/** e.g. "Dec 20". Fixed locale so tests and renders agree. */
export function shortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
}
