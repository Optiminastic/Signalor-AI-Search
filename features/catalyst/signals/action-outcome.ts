/** What an action achieved, for the Outcome column: visitors, AI sites, another
 * improvement, or where it stands. Pure. */
import type { SignalAction, StageKey, WindowRow } from '@/features/catalyst/signals/signals-types'

const MAX_PARTS = 2
// An "improvement" needs the latest full window at least 25% above the baseline, and
// more than a rounding error (mirrors the outcome engine's "moved" rule in spirit).
const IMPROVED_RATIO = 1.25
const IMPROVED_MIN_GAIN = 0.2
const COUNT = new Intl.NumberFormat('en-GB')

export interface OutcomePart {
  text: string
  /** Hover text: the detail behind the number. */
  title: string
  /** A result (green-worthy) or just a status (muted). */
  kind: 'result' | 'status'
}

const plural = (n: number, word: string): string =>
  `${COUNT.format(n)} ${word}${n === 1 ? '' : 's'}`

function stageAt(action: SignalAction, key: StageKey): { at: string | null; detail?: string } {
  return action.stages.find(s => s.key === key) ?? { at: null }
}

function visitors(action: SignalAction): OutcomePart | null {
  const v = action.traffic.visits
  return v && v > 0
    ? {
        text: plural(v, 'visitor'),
        title: 'People who visited through this action',
        kind: 'result',
      }
    : null
}

function aiSites(action: SignalAction): OutcomePart | null {
  const engines = [...new Set(action.citations.map(c => c.engine))]
  if (engines.length) {
    return {
      text: plural(engines.length, 'AI site'),
      title: `Cited by ${engines.join(', ')}`,
      kind: 'result',
    }
  }
  const cited = stageAt(action, 'cited')
  return cited.at
    ? { text: 'Cited by AI', title: cited.detail ?? 'An AI answer cited this', kind: 'result' }
    : null
}

function latestAfter(row: WindowRow): number | null {
  const values = [row.after[90], row.after[30], row.after[14], row.after[7]]
  return values.find(v => v !== null && v !== undefined) ?? null
}

function improvement(action: SignalAction): OutcomePart | null {
  const crawls = action.windows.find(r => /crawler/i.test(r.signal))
  if (!crawls || crawls.baseline === null) return null
  const after = latestAfter(crawls)
  if (
    after === null ||
    after < crawls.baseline * IMPROVED_RATIO ||
    after - crawls.baseline < IMPROVED_MIN_GAIN
  )
    return null
  const pct =
    crawls.baseline > 0 ? Math.round(((after - crawls.baseline) / crawls.baseline) * 100) : null
  const text = pct === null ? 'AI crawls started' : `AI crawls up ${pct}%`
  return {
    text,
    title: `${crawls.signal}: ${crawls.baseline} before, ${after} after`,
    kind: 'result',
  }
}

function status(action: SignalAction): OutcomePart {
  const crawled = stageAt(action, 'crawled')
  if (crawled.at)
    return {
      text: `Crawled by ${crawled.detail ?? 'AI'}`,
      title: 'Seen by AI crawlers; no visitors or citations yet',
      kind: 'status',
    }
  if (stageAt(action, 'live').at)
    return {
      text: 'Live, no results yet',
      title: 'Live; waiting for crawlers, citations or visitors',
      kind: 'status',
    }
  return { text: 'Not live yet', title: 'Not live yet', kind: 'status' }
}

/** Up to two things the action achieved; where it stands when it hasn't achieved any yet. */
export function outcomeParts(action: SignalAction): OutcomePart[] {
  const results = [visitors(action), aiSites(action), improvement(action)].filter(
    (p): p is OutcomePart => p !== null,
  )
  return results.length ? results.slice(0, MAX_PARTS) : [status(action)]
}
