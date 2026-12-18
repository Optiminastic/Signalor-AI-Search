/**
 * Read a robots.txt and say, for each AI crawler, whether it may crawl the site root.
 *
 * Follows RFC 9309 where it matters for that answer:
 *  - consecutive `User-agent` lines share one group of rules;
 *  - a bot with no group of its own falls back to the `User-agent: *` group;
 *  - `Allow` wins over `Disallow` for the same path.
 *
 * `allowed` is true when the bot is named and may crawl, false when it's blocked
 * (by name or by `*`), and null when nothing mentions it (crawling by default).
 */

export interface BotAccess {
  bot: string
  allowed: boolean | null
}

interface Group {
  agents: string[]
  rules: Array<{ allow: boolean; path: string }>
}

export const AI_BOTS = [
  'GPTBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Bytespider',
] as const

export function parseRobotsGroups(robots: string): Group[] {
  const groups: Group[] = []
  let current: Group | null = null
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim()
    const sep = line.indexOf(':')
    if (sep < 1) continue
    const key = line.slice(0, sep).trim().toLowerCase()
    const value = line.slice(sep + 1).trim()
    if (key === 'user-agent') {
      // A user-agent line after rules starts a new group; consecutive ones share it.
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] }
        groups.push(current)
      }
      if (value) current.agents.push(value.toLowerCase())
    } else if ((key === 'allow' || key === 'disallow') && current) {
      current.rules.push({ allow: key === 'allow', path: value })
    }
  }
  return groups
}

const ROOT_PATHS = new Set(['/', '/*'])

/** True when these rules keep a crawler off the whole site. */
function blocksRoot(rules: Group['rules']): boolean {
  const disallowed = rules.some(r => !r.allow && ROOT_PATHS.has(r.path))
  const allowed = rules.some(r => r.allow && (ROOT_PATHS.has(r.path) || r.path === '/$'))
  return disallowed && !allowed
}

export function aiBotAccess(robots: string, bots: readonly string[] = AI_BOTS): BotAccess[] {
  const groups = parseRobotsGroups(robots)
  const star = groups.filter(g => g.agents.includes('*')).flatMap(g => g.rules)
  return bots.map(bot => {
    const own = groups.filter(g => g.agents.includes(bot.toLowerCase()))
    if (own.length) return { bot, allowed: !blocksRoot(own.flatMap(g => g.rules)) }
    return { bot, allowed: blocksRoot(star) ? false : null }
  })
}

export type CrawlerVerdict = 'allowed' | 'partial' | 'blocked'

export interface CrawlerResult {
  bot: string
  verdict: CrawlerVerdict
  /** The User-agent group that applied: the bot's own name, `*`, or null when none did. */
  group: string | null
  /** The rule that decided the verdict, e.g. `Disallow: /`, or null when no rule did. */
  rule: string | null
  /** Paths this bot is kept out of while the rest of the site stays open. */
  blockedPaths: string[]
}

type Rule = Group['rules'][number]

const ruleText = (r: Rule): string => `${r.allow ? 'Allow' : 'Disallow'}: ${r.path}`

/** The rules for `bot`: its own group(s) first, else the `*` group, per RFC 9309. */
function rulesFor(groups: Group[], bot: string): { group: string | null; rules: Rule[] } {
  const own = groups.filter(g => g.agents.includes(bot.toLowerCase()))
  if (own.length) return { group: bot, rules: own.flatMap(g => g.rules) }
  const star = groups.filter(g => g.agents.includes('*'))
  if (star.length) return { group: '*', rules: star.flatMap(g => g.rules) }
  return { group: null, rules: [] }
}

function verdictFor(bot: string, group: string | null, rules: Rule[]): CrawlerResult {
  const disallowRoot = rules.find(r => !r.allow && ROOT_PATHS.has(r.path))
  const allowRoot = rules.find(r => r.allow && (ROOT_PATHS.has(r.path) || r.path === '/$'))
  if (disallowRoot && !allowRoot)
    return { bot, verdict: 'blocked', group, rule: ruleText(disallowRoot), blockedPaths: [] }
  const blockedPaths = rules.filter(r => !r.allow && r.path && !ROOT_PATHS.has(r.path))
  const paths = blockedPaths.map(r => r.path)
  if (paths.length)
    return { bot, verdict: 'partial', group, rule: ruleText(blockedPaths[0]!), blockedPaths: paths }
  return {
    bot,
    verdict: 'allowed',
    group,
    rule: allowRoot ? ruleText(allowRoot) : null,
    blockedPaths: [],
  }
}

/** For each bot: may it crawl the site, which group applied, and which rule decided it. */
export function crawlerVerdicts(robots: string, bots: readonly string[]): CrawlerResult[] {
  const groups = parseRobotsGroups(robots)
  return bots.map(bot => {
    const { group, rules } = rulesFor(groups, bot)
    return verdictFor(bot, group, rules)
  })
}
