/**
 * The example brand the home page cards show. Fictional on purpose, and labelled
 * "Example" on every card: these are illustrations of the product, not results.
 */
export const SAMPLE_BRAND = 'Northwind'

export interface PillarScore {
  name: string
  score: number
}

export const SAMPLE_SCORE = 64

export const SAMPLE_PILLARS: readonly PillarScore[] = [
  { name: 'Content', score: 72 },
  { name: 'Schema', score: 41 },
  { name: 'E-E-A-T', score: 68 },
  { name: 'Technical', score: 80 },
  { name: 'Entity', score: 55 },
  { name: 'AI visibility', score: 47 },
]

export type AnswerStatus = 'named' | 'cited' | 'missing'

export interface EngineAnswer {
  engine: string
  status: AnswerStatus
  /** Where the brand appears in the answer, when it does. */
  position?: number
}

export const SAMPLE_PROMPT = 'Which CRM is best for a 10-person sales team?'

export const SAMPLE_ANSWERS: readonly EngineAnswer[] = [
  { engine: 'ChatGPT', status: 'named', position: 2 },
  { engine: 'Claude', status: 'named', position: 1 },
  { engine: 'Gemini', status: 'missing' },
  { engine: 'Perplexity', status: 'cited' },
  { engine: 'Copilot', status: 'missing' },
]

export interface ShareRow {
  brand: string
  share: number
  ours?: boolean
}

export const SAMPLE_SHARE: readonly ShareRow[] = [
  { brand: 'Acme CRM', share: 44 },
  { brand: SAMPLE_BRAND, share: 31, ours: true },
  { brand: 'Globex', share: 25 },
]
