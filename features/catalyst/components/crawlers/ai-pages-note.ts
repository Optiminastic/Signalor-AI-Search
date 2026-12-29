import type { GAAiPages } from '@/lib/api/integrations'

type AiPage = GAAiPages['pages'][number]

/** "ChatGPT 8 · Perplexity 4": where a page's AI visits came from. */
export function enginesNote(page: AiPage): string {
  return page.engines.map(e => `${e.engine} ${String(e.sessions)}`).join(' · ')
}
