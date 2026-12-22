/**
 * Copy for the content-driven marketing pages built on FeaturePage:
 * /features/[slug], /solutions/ecommerce and /security.
 *
 * Every example board is illustrative and says so on the page. Example sites
 * use reserved `.example` domains so no real site is implied.
 */

import type { ExploreLink } from '@/features/site/components/tools/keep-exploring'

export type FeatureTone = 'good' | 'bad' | 'warn' | 'neutral'

export interface FeatureCta {
  label: string
  href: string
}

export interface BoardRow {
  label: string
  /** Small secondary text under the label, e.g. the engine or source. */
  meta?: string
  value: string
  tone?: FeatureTone
}

export interface BoardPanel {
  title: string
  rows: BoardRow[]
}

export interface FeatureCard {
  label: string
  title: string
  body: string
}

export interface FeatureStep {
  title: string
  body: string
}

interface BlockBase {
  id: string
  eyebrow: string
  title: string
}

export interface CardsBlock extends BlockBase {
  kind: 'cards'
  intro?: string
  cards: FeatureCard[]
}

export interface ProseBlock extends BlockBase {
  kind: 'prose'
  paragraphs: string[]
}

export interface TableBlock extends BlockBase {
  kind: 'table'
  intro?: string
  head: string[]
  /** First cell of each row is the row header. */
  rows: string[][]
}

export interface StepsBlock extends BlockBase {
  kind: 'steps'
  intro?: string[]
  heading: string
  steps: FeatureStep[]
}

export interface CopyBlock extends BlockBase {
  kind: 'copy'
  intro: string
  text: string
  note?: string
}

export type FeatureBlock = CardsBlock | ProseBlock | TableBlock | StepsBlock | CopyBlock

export interface FeatureFaq {
  question: string
  answer: string
}

export interface FeaturePageContent {
  path: string
  /** Pill above the headline, e.g. `Feature · Brand sentiment`. */
  badge: string
  seo: { title: string; description: string; keywords: string[] }
  breadcrumb: Array<{ name: string; path: string }>
  hero: {
    headline: string
    sub: string
    primary: FeatureCta
    secondary: FeatureCta
    board?: BoardPanel[]
  }
  blocks: FeatureBlock[]
  faq: FeatureFaq[]
  explore: ExploreLink[]
}
