import {
  BookOpen,
  CircleDashed,
  Clock,
  FileText,
  Fingerprint,
  MessageSquareDot,
  PauseCircle,
  Plug,
  Sparkles,
  TriangleAlert,
  Unplug,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import type { BrainColumn, Flag } from '@/features/catalyst/components/agent-page/brain/brain-model'
import { BLUE, GREEN, PURPLE } from '@/features/catalyst/constants'
import type { BrainKind } from '@/lib/api/agent-mode-brain'

interface KindLook {
  /** Column heading. */
  label: string
  /** One item of this kind, for the detail pane. */
  one: string
  icon: LucideIcon
  /** The stripe on the item's leading edge: a data colour, never the brand red. */
  colour: string
}

const INK = 'var(--cat-ink)'
const MUTED = 'var(--cat-ink-3)'

/** Two families: what the Agent does (blue, purple) and what it knows (ink, green); the rest is grey. */
export const KIND_LOOK: Record<BrainKind, KindLook> = {
  job: { label: 'What it runs', one: 'Job', icon: Zap, colour: BLUE },
  skill: { label: 'What it can do', one: 'Skill', icon: Sparkles, colour: PURPLE },
  brand: { label: 'The brand', one: 'About the brand', icon: Fingerprint, colour: INK },
  core: { label: 'Always told', one: 'Always told', icon: BookOpen, colour: MUTED },
  knowledge: { label: 'What it can read', one: 'Knowledge', icon: FileText, colour: GREEN },
  source: { label: 'Connected tools', one: 'Tool', icon: Plug, colour: MUTED },
}

/** The heading over each column of the map. */
export const COLUMN_LABEL: Record<BrainColumn, string> = {
  job: 'What it runs',
  skill: 'What it can do',
  brand: 'About the brand',
  knowledge: 'What it can read',
  source: 'Connected tools',
}

interface FlagLook {
  /** On an item. */
  label: string
  /** On the filter that shows every item with this flag. */
  filter: string
  icon: LucideIcon
}

export const FLAG_LOOK: Record<Flag, FlagLook> = {
  review: { label: 'To review', filter: 'To review', icon: MessageSquareDot },
  empty: { label: 'Not learned yet', filter: 'Not learned yet', icon: CircleDashed },
  stale: { label: 'Stale', filter: 'Stale', icon: Clock },
  not_connected: { label: 'Not connected', filter: 'Not connected', icon: Unplug },
  off: { label: 'Off', filter: 'Switched off', icon: PauseCircle },
  unavailable: { label: 'Unavailable', filter: 'Unavailable', icon: TriangleAlert },
}

const EDGE_WORDS: Record<string, { out: string; back: string }> = {
  uses: { out: 'Uses', back: 'Used by' },
  reads: { out: 'Reads', back: 'Read by' },
  writes: { out: 'Writes', back: 'Written by' },
  summarises: { out: 'Summarises', back: 'Summarised in' },
  'sends through': { out: 'Sends through', back: 'Sends for' },
  'data from': { out: 'Data from', back: 'Feeds' },
}

/** How a link reads from one of its ends: "Reads" going out, "Read by" coming back. */
export function edgeWords(kind: string, direction: 'out' | 'back'): string {
  return EDGE_WORDS[kind]?.[direction] ?? kind.charAt(0).toUpperCase() + kind.slice(1)
}

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** "2026-12-01" as "1 Dec 2026"; the text itself when it is not a date. */
export function formatDay(day: string): string {
  const parsed = new Date(`${day}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? day : DAY.format(parsed)
}
