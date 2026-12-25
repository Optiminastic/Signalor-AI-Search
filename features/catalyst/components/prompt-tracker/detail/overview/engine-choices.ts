import type { EngineChoice } from '@/features/catalyst/components/prompt-tracker/detail/overview/EngineButtons'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { ENGINE_ORDER, mentionCounts, type TrendPoint } from '@/features/catalyst/prompt-trend'

const LABELS: Record<string, string> = {
  chatgpt: 'ChatGPT',
  gemini: 'Gemini',
  perplexity: 'Perplexity',
  claude: 'Claude',
}

/** The engines that have ever answered this prompt, in the fixed order (all four when none has). */
export function promptEngines(all: PromptEngineResult[]): { engine: string; label: string }[] {
  const seen = new Map(all.map(r => [r.engine, r.engineLabel]))
  const engines = ENGINE_ORDER.filter(e => seen.has(e))
  return (engines.length ? engines : ENGINE_ORDER).map(engine => ({
    engine,
    label: seen.get(engine) || LABELS[engine] || engine,
  }))
}

/** Each engine's answer on one day and how many times it names your brand. */
export function engineChoices(
  engines: { engine: string; label: string }[],
  point: TrendPoint | undefined,
  read: { texts: Map<number, string>; brands: TrackedBrand[] },
): EngineChoice[] {
  const own = read.brands.findIndex(b => b.isBrand)
  return engines.map(({ engine, label }) => {
    const result = point?.answers.find(r => r.engine === engine)
    const counts = result
      ? mentionCounts(result, read.texts.get(result.id) ?? result.snippet, read.brands)
      : []
    return { engine, label, result, mentions: own < 0 ? 0 : (counts[own] ?? 0) }
  })
}
