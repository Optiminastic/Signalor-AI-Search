export interface Engine {
  name: string
  logo: string
  /** Black logos are flipped to white in dark mode. */
  invertInDark?: boolean
}

/** The AI engines Signalor checks, in the order the home page shows them. */
export const ENGINES: readonly Engine[] = [
  { name: 'ChatGPT', logo: '/logos/chatgpt.svg', invertInDark: true },
  { name: 'Claude', logo: '/logos/claude.svg' },
  { name: 'Gemini', logo: '/logos/gemini.svg' },
  { name: 'Perplexity', logo: '/logos/perplexity.svg' },
  { name: 'Copilot', logo: '/logos/copilot.svg' },
  { name: 'Google AI', logo: '/logos/google.svg' },
  { name: 'Grok', logo: '/logos/grok.svg', invertInDark: true },
  { name: 'DeepSeek', logo: '/logos/deepseek.svg' },
]

/** One engine by name (the sample cards use a few of them). */
export function engineNamed(name: string): Engine | undefined {
  return ENGINES.find(engine => engine.name === name)
}
