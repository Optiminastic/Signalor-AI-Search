export interface CompareColumn {
  name: string
  logo: string
  points: readonly string[]
  footnote: string
}

/** "Why not just ask Claude?": what each one does for your brand's AI visibility. */
export const SIGNALOR_COLUMN: CompareColumn = {
  name: 'SignalorAI',
  logo: '/icon.svg',
  points: [
    'Watches your brand across ChatGPT, Claude, Gemini, Perplexity and more.',
    'Runs your tracked prompts on a schedule, not just once.',
    'Scores your site on 6 GEO pillars, 0 to 100.',
    'Gives you a fix list, sorted by impact.',
    'Shows which pages AI cites, and which it skips.',
    'Tracks how often competitors are mentioned instead of you.',
    'Applies schema fixes on WordPress and Shopify.',
  ],
  footnote: 'Built to measure and move where you show up in AI answers.',
}

export const CLAUDE_COLUMN: CompareColumn = {
  name: 'Claude',
  logo: '/logos/claude.svg',
  points: [
    'Answers one question, one time.',
    "Can't see what ChatGPT, Gemini or Perplexity say about you.",
    "Can't remember what it told you last week.",
    "Can't measure your brand's visibility in AI search.",
    "Can't tell you why you weren't cited.",
    'Leaves you a to-do list to work through yourself.',
  ],
  footnote: 'Built to answer questions. Everything above is on you.',
}
