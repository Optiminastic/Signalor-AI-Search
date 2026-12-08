/**
 * Find a brand's rivals in search-autocomplete suggestions ("hubspot vs salesforce").
 *
 * A rival is the first real word after "vs" / "versus" / "or" / "compared to" in a
 * suggestion that names the brand. Each rival's share is the % of the brand's
 * comparison searches that name it.
 */

export interface Rival {
  name: string
  mentions: number
  /** % of the brand's comparison searches that name this rival. */
  sharePct: number
}

export interface CompetitorSummary {
  brand: string
  you: Rival
  rivals: Rival[]
  totalSuggestions: number
  /** Suggestions that compare the brand with something. */
  comparisonQueries: number
}

const SPLIT = /\bvs\.?\b|\bversus\b|\bor\b|\bcompared to\b|\bcompared with\b/

// Words that follow "vs" but aren't brands.
const STOP = new Set([
  'vs',
  'versus',
  'comparison',
  'compare',
  'compared',
  'review',
  'reviews',
  'pricing',
  'price',
  'prices',
  'cost',
  'alternative',
  'alternatives',
  'competitor',
  'competitors',
  'discount',
  'coupon',
  'login',
  'sign',
  'signup',
  'com',
  'net',
  'org',
  'io',
  'ai',
  'app',
  'apps',
  'the',
  'and',
  'or',
  'for',
  'of',
  'to',
  'a',
  'an',
  'in',
  'on',
  'with',
  'best',
  'top',
  'free',
  'paid',
  'what',
  'which',
  'is',
  'are',
  'better',
  'cheaper',
  'difference',
  'reddit',
  'quora',
  'youtube',
  'online',
  'offline',
  'software',
  'tool',
  'tools',
  'platform',
  'service',
  'services',
  'company',
  'companies',
  'website',
  'websites',
  'site',
  'sites',
  'other',
  'others',
  'similar',
  'like',
  'same',
  'new',
  'old',
  'books',
  'book',
  'news',
  'journals',
  'journal',
  'printed',
  'print',
  'academic',
  'library',
  'libraries',
  'encyclopedia',
  'blog',
  'blogs',
  'google',
  'search',
  'chat',
  'crm',
  'email',
  'not',
  'real',
  'fake',
  'legit',
  'safe',
  'good',
  'bad',
  'reliable',
  'accurate',
  'source',
  'sources',
  'us',
  'uk',
  // Category and quality words: "hubspot vs other crms", "wikipedia vs forums credibility".
  'crms',
  'project',
  'projects',
  'management',
  'erp',
  'cms',
  'marketing',
  'sales',
  'automation',
  'analytics',
  'database',
  'databases',
  'forum',
  'forums',
  'credibility',
  'reliability',
  'accuracy',
  'trust',
  'trustworthy',
  'quality',
  'features',
  'feature',
  'plans',
  'plan',
  'support',
  'integration',
  'integrations',
  'template',
  'templates',
  'notes',
  'docs',
  'spreadsheet',
  'spreadsheets',
  'wiki',
  'wikis',
  'ai-powered',
  'enterprise',
  'startup',
  'startups',
  'small',
  'business',
  'businesses',
  'teams',
  'team',
  'personal',
  'students',
  'india',
  'usa',
  '2024',
  '2025',
  '2026',
  '2027',
])

const TLD = /\.(com|ai|io|net|org|co|app|dev)$/

export function deriveBrand(input: string): string {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split(/[/?#]/)[0]
  return host.split('.')[0] ?? ''
}

function firstRival(chunk: string, brand: string): string | null {
  for (const raw of chunk.replace(/[^a-z0-9\s.-]/g, ' ').split(/\s+/)) {
    const word = raw.replace(/^[-.]+|[-.]+$/g, '').replace(TLD, '')
    if (!word || STOP.has(word) || /^\d+$/.test(word)) continue
    if (word.length < 3 || word === brand || word.includes(brand)) return null
    return word
  }
  return null
}

export function summarizeCompetitors(
  suggestions: string[],
  brand: string,
  limit = 8,
): CompetitorSummary {
  const b = brand.toLowerCase()
  const unique = [...new Set(suggestions.map(s => s.trim().toLowerCase()).filter(Boolean))]
  const counts = new Map<string, number>()
  let comparisonQueries = 0

  for (const s of unique) {
    if (!s.includes(b)) continue
    const parts = s.split(SPLIT)
    if (parts.length < 2) continue
    comparisonQueries += 1
    // The rival may sit on either side: "hubspot vs salesforce" or "salesforce vs hubspot".
    const named = new Set<string>()
    parts.forEach((part, i) => {
      if (part.includes(b)) return
      const rival = firstRival(i === 0 ? part.split(/\s+/).reverse().join(' ') : part, b)
      if (rival) named.add(rival)
    })
    for (const r of named) counts.set(r, (counts.get(r) ?? 0) + 1)
  }

  const pct = (n: number) => (comparisonQueries ? Math.round((n / comparisonQueries) * 100) : 0)
  const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const rivals = [...counts.entries()]
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .slice(0, limit)
    .map(([name, mentions]) => ({ name: title(name), mentions, sharePct: pct(mentions) }))

  return {
    brand: b,
    you: { name: title(b), mentions: comparisonQueries, sharePct: comparisonQueries ? 100 : 0 },
    rivals,
    totalSuggestions: unique.length,
    comparisonQueries,
  }
}
