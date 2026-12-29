import { botGetsIn, botState, type BotState } from '@/features/catalyst/geo-pillars'
import type { GeoBot } from '@/lib/api/geo-pillars'

/** The AI engines we track, always named on the Overview. */
const MAIN_ENGINES = ['ChatGPT', 'Claude', 'Gemini', 'Perplexity']
const NOT_CHECKED = 'Not checked'

export interface BotEngine {
  engine: string
  bots: GeoBot[]
  state: BotState
  /** Every bot we could check gets in. */
  getsIn: boolean
  known: boolean
}

function toEngine(engine: string, bots: GeoBot[]): BotEngine {
  const checked = bots.filter(b => botState(b).label !== NOT_CHECKED)
  const out = checked.filter(b => !botGetsIn(b))
  // The worst news first: a bot that is out, then one we could check, then any.
  const state = botState((out[0] ?? checked[0] ?? bots[0]) as GeoBot)
  const label =
    out.length > 0 && bots.length > 1 ? `${out.length} of ${bots.length} can’t get in` : state.label
  return {
    engine,
    bots,
    state: { ...state, label },
    getsIn: checked.length > 0 && out.length === 0,
    known: checked.length > 0,
  }
}

/** The bots under the engine they work for, the four tracked engines first. */
export function botEngines(bots: GeoBot[]): BotEngine[] {
  const byEngine = new Map<string, GeoBot[]>()
  bots.forEach(b => byEngine.set(b.engine, [...(byEngine.get(b.engine) ?? []), b]))
  const rank = (e: string): number =>
    MAIN_ENGINES.includes(e) ? MAIN_ENGINES.indexOf(e) : MAIN_ENGINES.length
  return [...byEngine]
    .map(([engine, list]) => toEngine(engine, list))
    .sort((a, b) => rank(a.engine) - rank(b.engine))
}

/** The engines to name on the Overview: the main four, and any other that can't get in. */
export function overviewEngines(engines: BotEngine[]): { shown: BotEngine[]; more: number } {
  const shown = engines.filter(e => MAIN_ENGINES.includes(e.engine) || (e.known && !e.getsIn))
  return { shown, more: engines.length - shown.length }
}

/** "All 9 AI services get in"; counts only the ones we could check, empty when none were. */
export function enginesLine(engines: BotEngine[]): string {
  const known = engines.filter(e => e.known)
  if (known.length === 0) return ''
  const inside = known.filter(e => e.getsIn).length
  const all = inside === known.length && known.length > 1
  return all
    ? `All ${known.length} AI services get in`
    : `${inside} of ${known.length} AI services get in`
}
