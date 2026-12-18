/** The AI and search crawlers the AI crawler checker reports on, grouped by company. */

export type CrawlerCompany = 'OpenAI' | 'Anthropic' | 'Perplexity' | 'Search and others'

export interface AiCrawler {
  bot: string
  company: CrawlerCompany
  /** Who runs it, for the table. */
  owner: string
  does: string
  ifBlocked: string
}

export const AI_CRAWLERS: AiCrawler[] = [
  {
    bot: 'GPTBot',
    company: 'OpenAI',
    owner: 'OpenAI',
    does: 'Collects pages to train OpenAI models.',
    ifBlocked: 'Your pages are left out of future training. ChatGPT search is not affected.',
  },
  {
    bot: 'OAI-SearchBot',
    company: 'OpenAI',
    owner: 'OpenAI',
    does: 'Indexes pages for ChatGPT search results.',
    ifBlocked: 'ChatGPT search can’t show or link to your pages.',
  },
  {
    bot: 'ChatGPT-User',
    company: 'OpenAI',
    owner: 'OpenAI',
    does: 'Opens a page when a ChatGPT user asks about it.',
    ifBlocked: 'ChatGPT can’t read your page when someone asks for it.',
  },
  {
    bot: 'ClaudeBot',
    company: 'Anthropic',
    owner: 'Anthropic',
    does: 'Collects pages to train Claude models.',
    ifBlocked: 'Your pages are left out of future training.',
  },
  {
    bot: 'Claude-SearchBot',
    company: 'Anthropic',
    owner: 'Anthropic',
    does: 'Indexes pages so Claude can find them for search answers.',
    ifBlocked: 'Claude’s search answers are less likely to include your pages.',
  },
  {
    bot: 'Claude-User',
    company: 'Anthropic',
    owner: 'Anthropic',
    does: 'Opens a page when a Claude user asks about it.',
    ifBlocked: 'Claude can’t read your page when someone asks for it.',
  },
  {
    bot: 'PerplexityBot',
    company: 'Perplexity',
    owner: 'Perplexity',
    does: 'Indexes pages for Perplexity answers.',
    ifBlocked: 'Perplexity is unlikely to cite your pages.',
  },
  {
    bot: 'Perplexity-User',
    company: 'Perplexity',
    owner: 'Perplexity',
    does: 'Opens a page when a Perplexity user asks about it.',
    ifBlocked: 'Perplexity can’t read your page on request.',
  },
  {
    bot: 'Googlebot',
    company: 'Search and others',
    owner: 'Google',
    does: 'Crawls pages for Google Search, including AI Overviews.',
    ifBlocked: 'Your pages drop out of Google Search and AI Overviews.',
  },
  {
    bot: 'Google-Extended',
    company: 'Search and others',
    owner: 'Google',
    does: 'A usage token: lets Google use your pages for Gemini and its AI models.',
    ifBlocked: 'Gemini training stops using your pages. Google Search is not affected.',
  },
  {
    bot: 'Bingbot',
    company: 'Search and others',
    owner: 'Microsoft',
    does: 'Crawls pages for Bing, which also feeds Copilot.',
    ifBlocked: 'Your pages drop out of Bing and Copilot answers.',
  },
  {
    bot: 'CCBot',
    company: 'Search and others',
    owner: 'Common Crawl',
    does: 'Builds the open Common Crawl dataset many AI models are trained on.',
    ifBlocked: 'Your pages are left out of new Common Crawl snapshots.',
  },
]

export const CRAWLER_GROUPS: Array<{ company: CrawlerCompany; note: string }> = [
  { company: 'OpenAI', note: 'Training, ChatGPT search and user-requested visits.' },
  { company: 'Anthropic', note: 'Training, search and user-requested visits.' },
  { company: 'Perplexity', note: 'Indexing and user-requested visits.' },
  {
    company: 'Search and others',
    note: 'Search indexing, Google’s AI usage token and Common Crawl.',
  },
]
