import type { FirstWins } from '@/lib/api/prompts'

/** The engines' names as people know them. */
const ENGINE_NAMES: Record<string, string> = { chatgpt: 'ChatGPT', perplexity: 'Perplexity' }

export function engineNames(engines: string[]): string {
  return engines.map(e => ENGINE_NAMES[e] ?? e).join(' and ')
}

/** The button's label: the first ask, or a retry once some answers are in. */
export function startLabel(peek: FirstWins): string {
  const started = peek.prompts.some(p => p.answered_by.length > 0)
  return started ? 'Try the missing answers again' : 'Check my top 3 buying prompts'
}

/** One line on what the peek covered; says so when stand-in prompts were used. */
export function coverageLine(peek: FirstWins): string {
  const total = peek.prompts.length
  const buying = peek.prompts.filter(p => p.buying_intent).length
  const names = engineNames(peek.engines)
  if (buying === total) return `Asked ${names} your ${String(total)} top buying prompts.`
  return `Asked ${names} your top ${String(total)} prompts (${String(buying)} buying, the rest stand in until you track more).`
}
