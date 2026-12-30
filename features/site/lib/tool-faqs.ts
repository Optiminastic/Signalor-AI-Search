// Per-tool FAQ content, rendered visibly on each tool page (via HomeFaq) and
// emitted as FAQPage JSON-LD in the matching layout. Keeping both in one place
// guarantees the structured data always matches the on-page content, which
// Google requires for FAQ rich results.

export interface ToolFaqItem {
  question: string
  answer: string
}

export const URL_ANALYZER_FAQ: ToolFaqItem[] = [
  {
    question: 'What does the GEO score measure?',
    answer:
      'The GEO score is a 0-100 composite that covers six pillars: Structure, Schema, Trust, Content, Citations, and Crawlability. Higher scores correlate with more frequent brand citations across ChatGPT, Claude, Gemini, and Perplexity.',
  },
  {
    question: 'Which AI engines does the URL analyzer check?',
    answer:
      'The free summary checks schema, llms.txt, robots.txt AI-bot directives, and on-page trust signals. Upgrading adds live probes across ChatGPT, Claude, Gemini, and Perplexity so you see actual AI-generated summaries of your page.',
  },
  {
    question: 'Is the URL analyzer really free?',
    answer:
      'Yes, you can run unlimited GEO audits on public URLs without creating an account. The free report shows the headline score, pillar breakdown, and top three fixes. Signing up unlocks the full fix queue, per-engine AI probes, and scheduled monitoring.',
  },
  {
    question: 'How is a GEO audit different from a traditional SEO audit?',
    answer:
      'Traditional SEO audits optimize for Google rankings using crawlability, backlinks, and page speed. A GEO audit focuses on why AI engines like ChatGPT and Gemini choose to cite, or skip, a page: schema completeness, entity clarity, trust signals, and structured content that language models can extract and attribute.',
  },
]

export const COMPETITORS_FAQ: ToolFaqItem[] = [
  {
    question: 'How are competitors identified?',
    answer:
      "Competitors are discovered from live Google autocomplete queries, the 'vs', 'alternatives to', and 'compared to' phrases real buyers type when evaluating your category. This gives you the rivals that matter in active purchase decisions, not a static CRM list.",
  },
  {
    question: 'What is co-mention frequency?',
    answer:
      "Co-mention frequency is how often a competitor appears alongside your brand in buyer comparison searches. A rival that appears in 60% of your brand's comparison queries is a higher-priority target than one appearing in 10%.",
  },
  {
    question: 'How is AI competitor analysis different from traditional SEO competitor tracking?',
    answer:
      'Traditional tools track keyword rankings and backlinks. AI competitor analysis tracks which brands generative engines like ChatGPT, Gemini, Perplexity, and Claude actually cite, recommend, and compare when buyers ask category questions, a fundamentally different signal set.',
  },
  {
    question: 'Can I see per-engine AI citation breakdowns?',
    answer:
      'The free tool shows search-autocomplete co-mentions. Signing up or upgrading adds per-engine AI citation benchmarks, revealing which rivals win on ChatGPT vs. Gemini vs. Perplexity, since the engines frequently disagree on category leaders.',
  },
]

export const SCHEMA_VALIDATOR_FAQ: ToolFaqItem[] = [
  {
    question: 'Which Schema.org types are validated?',
    answer:
      'The validator checks 18 types including Organization, Product, Article, FAQPage, HowTo, BreadcrumbList, Event, Review, AggregateRating, LocalBusiness, Person, WebPage, WebSite, SoftwareApplication, Course, JobPosting, Recipe, and VideoObject, covering the schema types most relevant to AI citation eligibility.',
  },
  {
    question: 'What counts as a partial or malformed schema?',
    answer:
      "A partial schema is missing required fields that AI engines expect, for example, an Organization block without a 'url' or 'name', or a Product without 'offers'. Malformed schemas have syntax errors or conflicting duplicate blocks that cause language models to ignore or mis-parse the structured data.",
  },
  {
    question: 'Why does JSON-LD matter for AI citations?',
    answer:
      'Generative engines like ChatGPT, Gemini, and Perplexity use structured data to understand entities, verify facts, and establish authority before citing a page. Complete, valid JSON-LD helps language models identify who you are, what you offer, and why you are credible, all inputs that influence citation decisions.',
  },
  {
    question: 'Can I validate multiple pages at once?',
    answer:
      'The free tool scans one URL at a time. Signing up or upgrading unlocks site-wide coverage roll-ups that show schema consistency across every template, plus ready-to-paste JSON-LD fix snippets ranked by GEO score impact.',
  },
]

export const DOMAIN_RATING_FAQ: ToolFaqItem[] = [
  {
    question: 'What is Domain Rating (DR)?',
    answer:
      "Domain Rating is a 0-100 score that reflects the strength of a website's backlink profile, the quantity and quality of other sites linking to it. A higher DR generally means more authoritative inbound links, which search engines and AI engines weigh when deciding which sources to trust and cite.",
  },
  {
    question: 'How is the Domain Rating calculated?',
    answer:
      "The checker uses DataForSEO's backlink index: the domain's rank there, scaled to a familiar 0-100 Domain Rating, plus how many unique domains link to it. Each domain's data is refreshed weekly. It's comparable to, but not the same number as, other providers' DR scores.",
  },
  {
    question: 'What is the global rank?',
    answer:
      "Global rank is the domain's worldwide position by authority, where #1 is the strongest. It's a quick way to gauge how a domain compares against the rest of the web, lower numbers mean more authority.",
  },
  {
    question: 'Does a high Domain Rating guarantee AI citations?',
    answer:
      "No. Backlink authority is one off-page trust signal among many. Earning AI citations also requires strong content quality, clear entity definitions, schema, and topical authority, all areas Signalor.ai's full GEO audit covers.",
  },
]

export const AI_CRAWLER_FAQ: ToolFaqItem[] = [
  {
    question: 'Should I block AI crawlers?',
    answer:
      "Block training bots such as GPTBot, ClaudeBot and Google-Extended if you don't want your pages used to train models. Keep search and user bots such as OAI-SearchBot, Claude-SearchBot and PerplexityBot allowed if you want AI answers to cite and link to you. Blocking those hides you from that traffic.",
  },
  {
    question: 'Does an allowed result mean AI will cite me?',
    answer:
      'No. Allowed only means a bot may fetch your pages. Whether an AI answer cites you depends on how clear and useful your content is, how other sites talk about you, and the question being asked.',
  },
  {
    question: 'Do all bots follow robots.txt?',
    answer:
      'The bots on this list say they follow it. robots.txt is a request, not a lock, so a badly behaved scraper can ignore it. To truly keep a page private, put it behind a login.',
  },
  {
    question: 'Where do I find my robots.txt file?',
    answer:
      'It always sits at the root of your domain, for example yourbrand.com/robots.txt. If that address shows a 404, you have no robots.txt and every bot may crawl the whole site.',
  },
  {
    question: 'Does robots.txt hide my content from AI?',
    answer:
      'Only from bots that follow it, and only going forward. Pages a bot already collected stay in its data, and AI tools can still learn about you from other sites that quote or link to you.',
  },
  {
    question: 'How often should I re-check my robots.txt?',
    answer:
      'After every site launch, redesign or platform move, since those often replace the file. Otherwise every few months, because AI companies add new bot names from time to time.',
  },
]

export const LLMS_TXT_GENERATOR_FAQ: ToolFaqItem[] = [
  {
    question: 'What is llms.txt?',
    answer:
      'A Markdown file at the root of your site that points AI tools to your most useful pages, with a short note on each. It was proposed in 2024 by Jeremy Howard and follows the format at llmstxt.org.',
  },
  {
    question: 'Will llms.txt improve my AI rankings?',
    answer:
      "Probably not on its own. It's a community proposal rather than an official standard, and no major AI company has said it uses the file to rank or cite pages. Treat it as cheap housekeeping, not a growth strategy.",
  },
  {
    question: 'Is llms.txt the same as robots.txt?',
    answer:
      'No. robots.txt tells bots which paths they may fetch. llms.txt suggests which pages are worth reading and what each one holds. It grants or blocks nothing.',
  },
  {
    question: 'Where does the llms.txt file go?',
    answer:
      'At the root of your domain, so it opens at yourbrand.com/llms.txt as plain text. Most site builders let you upload a file or add a redirect to one.',
  },
  {
    question: 'How often should I update llms.txt?',
    answer:
      'Whenever you add, rename or remove a key page, such as pricing, a product line or a main guide. Run the generator again and compare it with your current file.',
  },
  {
    question: 'What is llms-full.txt?',
    answer:
      "An optional companion file with the full text of your key pages in one place. It's mostly used by documentation sites. Most sites only need llms.txt.",
  },
]

export const AI_PROMPT_GENERATOR_FAQ: ToolFaqItem[] = [
  {
    question: 'How many prompts should I track?',
    answer:
      'Start with a small set, around 10 to 20, that covers discovery, comparison, problem and brand questions, then expand where you find gaps.',
  },
  {
    question: 'Are these real user searches?',
    answer:
      'No. They are suggestions built from what you enter. Edit them to match how your customers speak.',
  },
  {
    question: 'Is anything I type saved?',
    answer:
      'No. The prompts are built in your browser from what you enter. Nothing is sent to Signalor.ai or stored.',
  },
  {
    question: 'Should prompts include my brand name?',
    answer:
      'Mix both. Unbranded prompts show whether you are discovered, and branded ones show how you are described.',
  },
  {
    question: 'Should I track prompts for each country or language?',
    answer:
      'If you sell in more than one market, yes. Add the country or language to the prompt, because answers can differ by location and language.',
  },
  {
    question: 'How is a prompt different from a keyword?',
    answer:
      'A keyword is a short phrase typed into a search engine. A prompt is usually a longer, conversational question asked to an AI assistant, so it tells the AI more about what the buyer wants.',
  },
]

export const SITEMAP_GENERATOR_FAQ: ToolFaqItem[] = [
  {
    question: 'Is the sitemap generator free?',
    answer:
      'Yes. You can build a sitemap with up to 500 pages, with no account and no payment. For a larger site you get a partial file, and we tell you so.',
  },
  {
    question: 'How do I add the sitemap to my website?',
    answer:
      'Upload sitemap.xml to the main folder of your site so it opens at yourbrand.com/sitemap.xml. Then submit that address in Google Search Console and Bing Webmaster Tools.',
  },
  {
    question: 'Why are some of my pages missing?',
    answer:
      'We leave out broken pages, redirects, copies, "noindex" pages and pages your robots.txt blocks, and list each one with the reason. We also don’t run JavaScript, so a page linked only through a script can be missed, and addresses that differ only after a "?" count as one page.',
  },
  {
    question: 'Will a sitemap improve my Google ranking?',
    answer:
      'Not by itself. It helps search engines find your pages, which matters most for large or new sites. Whether a page is indexed and where it ranks depends on the page.',
  },
  {
    question: 'How often should I update my sitemap?',
    answer:
      'Whenever you add, move or remove pages. The file you download does not update itself, so run the generator again after changes, or let your website platform create the sitemap if it can.',
  },
]
