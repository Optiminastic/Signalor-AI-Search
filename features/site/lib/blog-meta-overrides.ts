/**
 * Meta tags for blog posts, set from the SEO sheet (28 Dec 2026).
 * Only the page's meta tags change: the post heading and blog cards still come from Sanity.
 * Titles are up to 60 characters and descriptions up to 160, so Google shows them in full.
 */
export type BlogMeta = { title: string; description: string }

export const BLOG_META_OVERRIDES: Readonly<Record<string, BlogMeta>> = {
  'what-is-signalor-ai-the-ai-search-visibility-platform-brands-need-in-2026': {
    title: 'How Does Signalor.ai Track Your AI Search Visibility?',
    description:
      'Discover how Signalor.ai tracks your brand’s citations across AI tools. See where competitors get cited and which site changes matter the most. Learn more.',
  },
  'what-is-ai-search-how-chatgpt-perplexity-and-gemini-actually-find-answers': {
    title: 'How Do AI Search Engines Find Answers and Choose Sources?',
    description:
      'Learn when AI search tools rely on training data or search the live web. Compare how ChatGPT, Gemini and Perplexity choose which sources to cite. Read more.',
  },
  'why-traditional-seo-is-no-longer-enough-for-brand-visibility': {
    title: 'Why Isn’t Traditional SEO Enough for AI Search Visibility?',
    description:
      'Understand why a top Google ranking may not earn your brand an AI mention. See how customer reviews and press coverage help AI tools find your brand. Read now.',
  },
  'what-is-schema-markup-a-simple-explanation-for-non-technical-people': {
    title: 'What Is Schema Markup and How Does It Help AI Search?',
    description:
      'See how schema markup helps AI tools identify the author of a blog post. Check your pages for missing schema and add it without writing any code. Read more.',
  },
  'what-is-a-geo-score-a-beginner-s-guide-to-your-ai-visibility-number': {
    title: 'What Is a Good GEO Score and How Can You Improve It?',
    description:
      'See how your GEO score reflects your chances of appearing in AI answers. Find out how schema, clear answers and brand mentions affect your score. Know more.',
  },
  'what-is-domain-rating-dr-the-complete-guide-for-2026': {
    title: 'How Does Ahrefs Calculate Your Domain Rating (DR)?',
    description:
      'Learn how Ahrefs scores your backlink profile on a scale from 0 to 100. Find out why links from ten sites can outweigh ten links from one site. Read more.',
  },
  'why-your-brand-isn-t-showing-up-in-chatgpt-and-what-you-can-do-about-it': {
    title: 'Why Doesn’t ChatGPT Recommend My Brand to Customers?',
    description:
      'Explore seven reasons ChatGPT may recommend competitors over your brand. Check whether Bing has indexed your pages and refresh outdated examples. Read now.',
  },
  'how-to-get-your-brand-cited-by-chatgpt-gemini-and-perplexity-in-2026': {
    title: 'How Can Brands Get Cited by ChatGPT, Gemini and Perplexity?',
    description:
      'Explore how to answer buyer questions with data that AI tools can cite. Track the pages AI tools cite each week and compare them with your own. Learn more.',
  },
  'ai-won-t-replace-your-marketing-strategy-bad-strategy-will': {
    title: 'Why Should Marketing Strategy Come Before AI Tools?',
    description:
      'Understand why your brand and audience should guide your use of AI tools. Ask three questions to test your strategy before you buy another AI tool. Read more.',
  },
  'how-to-track-whether-your-brand-shows-up-in-ai': {
    title: 'How Can I Track Brand Mentions in AI Search Results?',
    description:
      'See how to track brand mentions in answers from ChatGPT and Perplexity. Test five buyer questions and track which competitors appear over time. Read more.',
  },
}

export function blogMetaFor(slug: string, fallback: BlogMeta): BlogMeta {
  return BLOG_META_OVERRIDES[slug] ?? fallback
}
