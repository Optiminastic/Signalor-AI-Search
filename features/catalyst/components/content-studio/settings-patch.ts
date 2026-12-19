import type { ArticleSettings } from '@/lib/api/content-studio'

export type SettingsGroup = keyof ArticleSettings

/** A copy of `settings` with some fields of one group changed. */
export function patchSettings<G extends SettingsGroup>(
  settings: ArticleSettings,
  group: G,
  values: Partial<ArticleSettings[G]>,
): ArticleSettings {
  return { ...settings, [group]: { ...settings[group], ...values } }
}

export interface SectionProps {
  settings: ArticleSettings
  onChange: (next: ArticleSettings) => void
}

export const INPUT =
  'h-[34px] w-full rounded-md border border-[var(--cat-control-border)] bg-background-primary-default px-3 ' +
  'text-[13px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)] focus:ring-2 focus:ring-[#e04a3d]'

export const TEXTAREA = `${INPUT} h-auto min-h-[96px] py-2 leading-relaxed`

export const LABELS: Record<string, string> = {
  blog_post: 'Blog post',
  guide: 'Guide',
  how_to: 'How-to',
  listicle: 'List article',
  comparison: 'Comparison',
  case_study: 'Case study',
  news: 'News',
  professional: 'Professional',
  friendly: 'Friendly',
  conversational: 'Conversational',
  authoritative: 'Authoritative',
  playful: 'Playful',
  short: 'Short (~800 words)',
  medium: 'Medium (~1,400 words)',
  long: 'Long (~2,200 words)',
  we: 'We (the brand)',
  you: 'You (the reader)',
  neutral: 'Neutral',
}
