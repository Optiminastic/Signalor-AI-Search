/**
 * Code an owner can hand over or paste for a finding, filled in with their own name and
 * address. Only what we know is filled in; anything else is a part in CAPITALS to replace,
 * never a guess. Pure: builds text only.
 */
export type CodePlatform =
  | 'html'
  | 'nextjs'
  | 'wordpress'
  | 'shopify'
  | 'robots'
  | 'nginx'
  | 'apache'

export interface ReadyCode {
  platform: CodePlatform
  label: string
  /** Where it goes, in one line. */
  where: string
  code: string
}

export interface Brand {
  name: string
  url: string
}

const FINDING_PREFIX = 'sa:'

const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
]

/** Left out on purpose: a Content-Security-Policy has to be written for the site, or it breaks it. */
const SECURITY_HEADERS: [string, string][] = [
  ['Strict-Transport-Security', 'max-age=31536000'],
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'SAMEORIGIN'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
]

type JsonLd = Record<string, unknown>

/** "https://a.co/" for any address on the site. */
function homeOf(url: string): string {
  try {
    return `${new URL(url).origin}/`
  } catch {
    return url
  }
}

const organization = ({ name, url }: Brand, more: JsonLd): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name,
  url: homeOf(url),
  ...more,
})

const MARKUP: Record<string, (brand: Brand) => JsonLd> = {
  website_markup_missing: ({ name, url }) => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: homeOf(url),
  }),
  organization_markup_missing: brand => organization(brand, { logo: 'YOUR-LOGO-ADDRESS' }),
  contact_details_markup: brand =>
    organization(brand, {
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: 'YOUR-PHONE-NUMBER',
        email: 'YOUR-EMAIL',
      },
    }),
  profiles_not_linked: brand =>
    organization(brand, { sameAs: ['YOUR-LINKEDIN-PAGE', 'YOUR-INSTAGRAM-PAGE'] }),
}

/** JSON that can sit inside a script tag: "<" can never close the tag early. */
function safeJson(data: JsonLd): string {
  return JSON.stringify(data, null, 2).replaceAll('<', '\\u003c')
}

/** Quoted heredoc: PHP prints the tag exactly as it is. */
function wordpressHook(tag: string): string {
  return [
    "add_action('wp_head', function () {",
    '  if (!is_front_page()) {',
    '    return;',
    '  }',
    "  echo <<<'JSONLD'",
    tag,
    'JSONLD;',
    '});',
  ].join('\n')
}

function markupCode(data: JsonLd): ReadyCode[] {
  const json = safeJson(data)
  const tag = `<script type="application/ld+json">\n${json}\n</script>`
  return [
    { platform: 'html', label: 'HTML', where: "In your homepage's <head>.", code: tag },
    {
      platform: 'nextjs',
      label: 'Next.js',
      where: 'In your homepage, app/page.tsx.',
      code: [
        `const jsonLd = ${json}`,
        '',
        '// Inside what the page returns:',
        '<script',
        '  type="application/ld+json"',
        String.raw`  dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}`,
        '/>',
      ].join('\n'),
    },
    {
      platform: 'wordpress',
      label: 'WordPress',
      where: "At the end of your child theme's functions.php.",
      code: wordpressHook(tag),
    },
    {
      platform: 'shopify',
      label: 'Shopify',
      where: 'In layout/theme.liquid, just before </head>.',
      code: `{% if request.page_type == 'index' %}\n${tag}\n{% endif %}`,
    },
  ]
}

function robotsCode(): ReadyCode[] {
  const rules = AI_BOTS.map(bot => `User-agent: ${bot}`).join('\n')
  return [
    {
      platform: 'robots',
      label: 'robots.txt',
      where:
        'Add these lines to your robots.txt. These bots then follow only this block, so repeat under it any Disallow lines for private pages.',
      code: `${rules}\nAllow: /`,
    },
  ]
}

function headersCode(): ReadyCode[] {
  const entries = SECURITY_HEADERS.map(
    ([key, value]) => `        { key: '${key}', value: '${value}' },`,
  )
  return [
    {
      platform: 'nextjs',
      label: 'Next.js',
      where: 'Inside the settings object in next.config.',
      code: [
        'async headers() {',
        '  return [',
        '    {',
        "      source: '/(.*)',",
        '      headers: [',
        ...entries,
        '      ],',
        '    },',
        '  ]',
        '},',
      ].join('\n'),
    },
    {
      platform: 'nginx',
      label: 'Nginx',
      where: 'In the server block of your site.',
      code: SECURITY_HEADERS.map(([k, v]) => `add_header ${k} "${v}" always;`).join('\n'),
    },
    {
      platform: 'apache',
      label: 'Apache',
      where: 'In the .htaccess file of your site (needs mod_headers).',
      code: SECURITY_HEADERS.map(([k, v]) => `Header always set ${k} "${v}"`).join('\n'),
    },
  ]
}

/** The kind of a Site Audit finding ("http4xx"), or '' for anything else. */
export function findingKind(code: string): string {
  return code.startsWith(FINDING_PREFIX) ? code.slice(FINDING_PREFIX.length) : ''
}

/** Code for this finding on each platform; empty when there is none to give. */
export function readyCode(findingCode: string, brand: Brand): ReadyCode[] {
  const kind = findingKind(findingCode)
  if (kind === 'ai_bots_not_allowed') return robotsCode()
  if (kind === 'security_headers') return headersCode()
  const markup = Object.hasOwn(MARKUP, kind) ? MARKUP[kind] : undefined
  return markup && brand.name && brand.url ? markupCode(markup(brand)) : []
}

/** What to know before using it, or ''. */
export function codeNote(findingCode: string, code: string): string {
  const kind = findingKind(findingCode)
  const notes: string[] = []
  if (code.includes('YOUR-')) notes.push('Replace the parts in CAPITALS with your own details.')
  if (Object.hasOwn(MARKUP, kind) && kind !== 'website_markup_missing') {
    notes.push('If your site already has an Organization block, add the new lines to that one.')
  }
  if (kind === 'security_headers') {
    notes.push('Try it on a test copy first. A Content-Security-Policy needs your developer.')
  }
  return notes.join(' ')
}

const BOT_KINDS = new Set([
  'ai_bots_blocked',
  'ai_bots_not_allowed',
  'robots_blocks_site',
  'robots_unreadable',
])

/** How analyses made before "ai_bots_blocked" named it, after the firewall they met. */
const OLD_BLOCKED_CODE = /^sa:geo:\w+-blocks-ai-crawlers/

/** Whether the finding is about which AI tools get in, so their test results belong with it. */
export function isAboutBots(findingCode: string): boolean {
  return BOT_KINDS.has(findingKind(findingCode)) || OLD_BLOCKED_CODE.test(findingCode)
}

/** True for findings whose code can be tried in the schema.org validator. */
export function isMarkup(findingCode: string): boolean {
  return Object.hasOwn(MARKUP, findingKind(findingCode))
}
