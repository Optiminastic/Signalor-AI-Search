/**
 * Copy for the six /ai-visibility-tracker/[engine] pages.
 *
 * `status: 'soon'` marks an engine signalor.ai does not track yet (Google AI Mode):
 * its page explains the surface and sends visitors to the free tools that check
 * what it depends on, without claiming we read its answers.
 * Example cards use reserved `.example` domains so no real site is implied.
 */

export type TrackerSlug =
  | 'chatgpt'
  | 'google-ai-mode'
  | 'google-ai-overviews'
  | 'perplexity'
  | 'gemini'
  | 'claude'

export interface TrackerCard {
  /** Short category label shown above the title. */
  tag?: string
  title: string
  body: string
}

export interface TrackerFeature {
  label: string
  question: string
  body: string
}

export interface TrackerStat {
  label: string
  value: string
  tone?: 'good' | 'bad' | 'neutral'
}

export interface TrackerSource {
  domain: string
  kind: string
}

export interface TrackerCta {
  label: string
  href: string
}

export interface TrackerEngine {
  slug: TrackerSlug
  name: string
  status: 'tracked' | 'soon'
  seo: { title: string; description: string; keywords: string[] }
  hero: {
    headline: string
    accent: string
    sub: string
    primary: TrackerCta
    secondary: TrackerCta
  }
  /** Shown under the hero CTAs on engines we don't track yet. */
  notice?: string
  example: {
    label: string
    prompt: string
    /** `**Name**` marks a bolded brand. */
    answer: string
    note: string
    statsTitle: string
    stats: TrackerStat[]
    sourcesTitle: string
    sources: TrackerSource[]
  }
  features: { title: string; items: TrackerFeature[] }
  how: string[]
  table: { title: string; rows: Array<[string, string]> }
  act: string[]
  steps: TrackerCard[]
  shapes: TrackerCard[]
  missing: TrackerCard[]
  faq: Array<{ question: string; answer: string }>
}
