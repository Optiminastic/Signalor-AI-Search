import { describe, expect, it } from 'vitest'

import { PLAIN_TASK_NAMES, plainTaskName } from '@/features/catalyst/task-plain-names'

/** Every rule code the analyzer can raise (backend: pipeline/recommendations.py, unless noted). */
const ANALYZER_CODES = [
  'no_h1',
  'multiple_h1',
  'broken_heading_hierarchy',
  'no_faq_section',
  'no_lists',
  'no_answer_first',
  'few_internal_links',
  'no_citations',
  'no_statistics',
  'no_expert_quotes',
  'weak_authoritative_tone',
  'poor_readability',
  'no_technical_terms',
  'low_vocabulary_diversity',
  'low_word_count',
  'poor_paragraph_structure',
  'keyword_stuffing',
  'no_jsonld',
  'no_faqpage_schema',
  'no_article_schema',
  'no_organization_schema',
  'invalid_jsonld_structure',
  'incomplete_article_schema',
  'incomplete_organization_schema',
  'incomplete_faqpage_schema',
  'incomplete_product_schema',
  'incomplete_blogposting_schema',
  'incomplete_newsarticle_schema',
  'incomplete_howto_schema',
  'no_author',
  'no_author_bio',
  'no_publish_date',
  'no_updated_date',
  'few_external_citations',
  'no_trust_links',
  'low_source_diversity',
  'no_about_page',
  'no_first_hand_experience',
  'no_expertise_indicators',
  'low_authority',
  'low_trust_signals',
  'no_llms_txt',
  'ai_bots_blocked',
  // services/crawler_access.py
  'ai_crawler_blocked',
  'geo_competitor_cited',
  'ai_crawler_never_visited',
  'no_sitemap',
  'crawl_failed',
  'meta_noindex',
  'no_https',
  'slow_load_time',
  'no_viewport',
  'no_canonical',
  'brand_not_in_ai',
  'no_social_profiles',
  'no_wikipedia_presence',
  'no_reddit_presence',
  'not_in_google_ai',
  'no_reddit_ai_presence',
  'weak_brand_site',
  'crawl_blocked_403',
  'crawl_timeout',
  'no_product_schema',
  'no_review_schema',
  'no_breadcrumb_schema',
  'no_shipping_info',
  'no_returns_policy',
  'no_customer_reviews',
  'no_brand_story',
  'no_comparison_content',
  'no_ingredients_list',
  'no_use_cases',
  'no_how_to_use',
  'no_pricing_transparency',
  'no_trust_badges',
  'no_social_proof_numbers',
  'no_video_content',
  'no_sustainability_info',
  'no_bundle_offers',
  'thin_product_description',
  'no_structured_specs',
  'no_local_business_schema',
  'no_meta_description',
  'no_og_tags',
  'no_contact_page',
  'no_privacy_policy',
]

/** Words a business owner should not have to look up to read an action's name. */
const JARGON =
  /\b(json-?ld|schema|h1|canonical|noindex|viewport|meta|robots|llms|sitemap|https?|403|open graph|html|breadcrumb\w*|faqpage|hierarchy)\b/i

describe('PLAIN_TASK_NAMES', () => {
  it('has a plain name for every analyzer rule', () => {
    expect(ANALYZER_CODES).toHaveLength(86)
    const missing = ANALYZER_CODES.filter(code => !PLAIN_TASK_NAMES[code])
    expect(missing).toEqual([])
  })

  it('has no name for a code the analyzer does not raise', () => {
    const extra = Object.keys(PLAIN_TASK_NAMES).filter(code => !ANALYZER_CODES.includes(code))
    expect(extra).toEqual([])
  })

  it('uses no technical jargon in any name', () => {
    const offenders = Object.entries(PLAIN_TASK_NAMES).filter(([, name]) => JARGON.test(name))
    expect(offenders).toEqual([])
  })

  it('keeps every name short, and free of brackets and dashes', () => {
    for (const name of Object.values(PLAIN_TASK_NAMES)) {
      expect(name.length).toBeLessThanOrEqual(60)
      expect(name).not.toMatch(/[()\u2014\u2013]/)
    }
  })

  it('gives different rules different names', () => {
    const names = Object.values(PLAIN_TASK_NAMES)
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('plainTaskName', () => {
  it('swaps a known rule code for its plain name', () => {
    expect(plainTaskName('no_jsonld', 'Add JSON-LD Structured Data')).toBe(
      PLAIN_TASK_NAMES.no_jsonld,
    )
    expect(
      plainTaskName('ai_bots_blocked', 'Unblock AI Crawlers in robots.txt (Instant Fix)'),
    ).toBe('Let AI crawlers visit your site')
  })

  it('keeps the title the backend already worded in plain language (Site Audit codes)', () => {
    const title = 'Fix the pages that return an error'
    expect(plainTaskName('sa:librecrawl:broken-links', title)).toBe(title)
    expect(plainTaskName('siteone_broken_links', title)).toBe(title)
  })

  it('drops research and timing notes from a title it has no plain name for', () => {
    expect(plainTaskName('something_new', 'Add Charts (Research: +12% Visibility)')).toBe(
      'Add Charts',
    )
    expect(plainTaskName('something_new', 'Fix It (Instant Fix)')).toBe('Fix It')
    expect(plainTaskName('something_new', 'Add Links (5-Minute Fix)')).toBe('Add Links')
  })

  it('falls back to the title when there is no finding code', () => {
    expect(plainTaskName(undefined, 'Write a post')).toBe('Write a post')
    expect(plainTaskName('', 'Write a post')).toBe('Write a post')
  })
})
