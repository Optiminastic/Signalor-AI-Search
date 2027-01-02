/**
 * Plain names for the actions the analyzer raises.
 *
 * The backend titles these in the checker's own words ("Add JSON-LD Structured
 * Data", "Use Only One H1 Tag"), which a business owner has to look up. This
 * maps each rule code (backend: pipeline/recommendations.py) to a name anyone can
 * read. Site Audit findings ("sa:..." and "siteone_..." codes) are already
 * worded in plain language by the backend, so they are not listed and keep
 * their own title.
 */
export const PLAIN_TASK_NAMES: Readonly<Record<string, string>> = {
  // Page content
  no_h1: 'Give the page a clear main headline',
  multiple_h1: 'Use just one main headline per page',
  broken_heading_hierarchy: 'Put your headings in a logical order',
  no_faq_section: 'Add a questions and answers section',
  no_lists: 'Break up text with bullet or numbered lists',
  no_answer_first: 'Put the answer at the top of the page',
  few_internal_links: 'Link to more of your own pages',
  no_citations: 'Back up claims with trusted sources',
  no_statistics: 'Add numbers and data to your claims',
  no_expert_quotes: 'Add quotes from named experts',
  weak_authoritative_tone: 'Write with more confidence and authority',
  poor_readability: 'Make the writing easier to read',
  no_technical_terms: 'Use the words your industry uses',
  low_vocabulary_diversity: 'Vary your wording so it does not repeat',
  low_word_count: 'Write more on this page',
  poor_paragraph_structure: 'Use shorter, clearer paragraphs',
  keyword_stuffing: 'Stop repeating the same keyword',

  // Details that tell AI what a page is
  no_jsonld: 'Help AI understand your page with extra details',
  no_faqpage_schema: 'Tell AI which parts of your page are questions and answers',
  no_article_schema: 'Tell AI this page is an article',
  no_organization_schema: 'Tell AI who your company is',
  invalid_jsonld_structure: 'Fix the extra details AI cannot read',
  incomplete_article_schema: 'Fill in the missing article details',
  incomplete_organization_schema: 'Fill in the missing company details',
  incomplete_faqpage_schema: 'Fill in the missing question and answer details',
  incomplete_product_schema: 'Fill in the missing product details',
  incomplete_blogposting_schema: 'Fill in the missing blog post details',
  incomplete_newsarticle_schema: 'Fill in the missing news article details',
  incomplete_howto_schema: 'Fill in the missing how-to details',

  // Trust and credibility
  no_author: 'Show who wrote the page',
  no_author_bio: 'Add a short author bio with credentials',
  no_publish_date: 'Show when the page was published',
  no_updated_date: 'Show when the page was last updated',
  few_external_citations: 'Link out to more trusted sources',
  no_trust_links: 'Link to well-known, trusted sources',
  low_source_diversity: 'Use sources from more different sites',
  no_about_page: 'Link to your About page',
  no_first_hand_experience: 'Show first-hand experience',
  no_expertise_indicators: 'Show your expertise more clearly',
  low_authority: 'Build more authority in your topic',
  low_trust_signals: 'Add more reasons for people to trust you',

  // What AI says about you
  geo_competitor_cited: 'Get AI to name you where it names your competitors',

  // Site setup
  no_llms_txt: 'Add a short guide that tells AI what your site is about',
  ai_bots_blocked: 'Let AI crawlers visit your site',
  ai_crawler_blocked: 'Let the blocked AI engines read your site',
  ai_crawler_never_visited: 'Get AI engines to visit your site for the first time',
  no_sitemap: 'Add a map of your pages for search engines',
  crawl_failed: 'Fix pages that crawlers cannot open',
  meta_noindex: 'Stop hiding this page from search',
  no_https: 'Switch your site to a secure connection',
  slow_load_time: 'Make the page load faster',
  no_viewport: 'Make the page work on phones',
  no_canonical: 'Tell search engines which version of a page is the main one',
  crawl_blocked_403: 'Your site blocks automated visitors',
  crawl_timeout: 'Your site is too slow to check',
  no_meta_description: 'Write a short page summary for search results',
  no_og_tags: 'Set how your page looks when shared on social media',

  // Your brand across the web
  brand_not_in_ai: 'Get your brand mentioned in AI answers',
  no_social_profiles: 'Link to your social media profiles',
  no_wikipedia_presence: 'Work towards a Wikipedia page',
  no_reddit_presence: 'Take part in Reddit discussions',
  not_in_google_ai: "Get featured in Google's AI answers",
  no_reddit_ai_presence: 'Get your brand talked about on Reddit',
  weak_brand_site: 'Make your brand website clearer and stronger',

  // Shops and local businesses
  no_product_schema: 'Tell AI the price and stock of your products',
  no_review_schema: 'Tell AI about your customer ratings',
  no_breadcrumb_schema: 'Show AI how your pages are organised',
  no_shipping_info: 'Add shipping and delivery information',
  no_returns_policy: 'Add a returns and refund policy',
  no_customer_reviews: 'Add customer reviews and testimonials',
  no_brand_story: 'Tell your brand story',
  no_comparison_content: 'Create a page comparing you with competitors',
  no_ingredients_list: 'List the full ingredients or materials',
  no_use_cases: 'Add a section on who the product is for',
  no_how_to_use: 'Add a how-to-use guide',
  no_pricing_transparency: 'Show your prices clearly',
  no_trust_badges: 'Add trust badges and certifications',
  no_social_proof_numbers: 'Add numbers that show people trust you',
  no_video_content: 'Add a video or demo',
  no_sustainability_info: 'Add sustainability and sourcing information',
  no_bundle_offers: 'Add bundle or subscription options',
  thin_product_description: 'Write longer product descriptions',
  no_structured_specs: 'Add a clear list of product specifications',
  no_local_business_schema: 'Tell AI where your business is located',
  no_contact_page: 'Add contact information',
  no_privacy_policy: 'Add a privacy policy page',
}

/** Research figures and timing notes the checker puts after a title: "(Research: +40% ...)". */
const TITLE_NOTE = /\((?:Research|Instant|\d+-Minute|\d+-Hour)[^)]*\)/gi

/**
 * The name to show for an action: the plain name for its rule code, else the
 * backend's own title with any trailing research or timing note removed.
 */
export function plainTaskName(findingCode: string | undefined, title: string): string {
  const known = findingCode ? PLAIN_TASK_NAMES[findingCode] : undefined
  return known ?? title.replace(TITLE_NOTE, '').replace(/ {2,}/g, ' ').trim()
}
