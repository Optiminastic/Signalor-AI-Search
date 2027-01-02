/** The numbers and wording of a competitor's detail page. Pure: no React. */
import { BRAND_COLORS, ENGINE_ORDER } from '@/features/catalyst/prompt-trend'
import type {
  AuditSide,
  BasedOn,
  BrandStats,
  ComparedAnswer,
  CompetitorCompare,
  RivalPage,
  SourcePage,
} from '@/lib/api/competitor-analysis'

export const YOU_COLOR = BRAND_COLORS[0] ?? '#e04a3d'
export const RIVAL_COLOR = BRAND_COLORS[1] ?? '#2f6bd8'

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`
}

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

export function dayOf(iso: string | null): string {
  return iso ? DAY.format(new Date(iso)) : ''
}

/** "Based on 40 AI answers (10 prompts, 4 engines), last checked 24 Dec". */
export function basedOnLine(based: BasedOn): string {
  if (based.answers === 0) return 'No AI responses in this period'
  const what = `${plural(based.prompts, 'prompt')}, ${plural(based.engines, 'engine')}`
  return `Based on ${plural(based.answers, 'AI response')} (${what}), last checked ${dayOf(based.last_checked)}`
}

export function percent(value: number | null): string {
  return value === null ? '–' : `${Math.round(value)}%`
}

// ── Overview ────────────────────────────────────────────────────────────────

export interface Versus {
  key: 'share_of_voice' | 'first' | 'position' | 'citations'
  label: string
  help: string
  you: string
  rival: string
  /** Who leads, in words, and whether it is you. */
  verdict: string
  ahead: boolean | null
  /** Each brand over time, higher is always better. Empty when there is only one day. */
  trend: { you: number[]; rival: number[] }
}

const round1 = (n: number): number => Math.round(n * 10) / 10

interface Metric {
  key: Versus['key']
  label: string
  help: string
  show: (value: number) => string
  gap: (size: number) => string
  lowerIsBetter?: boolean
}

const METRICS: Metric[] = [
  {
    key: 'share_of_voice',
    label: 'Share of voice',
    help: 'Of all the times AI names you or a tracked competitor, how many are this brand.',
    show: v => `${Math.round(v)}%`,
    gap: n => `${plural(Math.round(n), 'pt')}`,
  },
  {
    key: 'first',
    label: 'Named first',
    help: 'Responses that name this brand before any other brand you track.',
    show: v => String(v),
    gap: n => plural(n, 'response'),
  },
  {
    key: 'position',
    label: 'Avg. position',
    help: 'Where the brand comes among the tracked brands a response names. #1 is first.',
    show: v => `#${v}`,
    gap: n => `${n} ${n === 1 ? 'place' : 'places'}`,
    lowerIsBetter: true,
  },
  {
    key: 'citations',
    label: 'Citations',
    help: 'Links to the brand’s website among the sources of these responses.',
    show: v => String(v),
    gap: n => plural(n, 'link'),
  },
]

function verdict(
  metric: Metric,
  you: BrandStats,
  rival: BrandStats,
): Pick<Versus, 'verdict' | 'ahead'> {
  const mine = you[metric.key]
  const theirs = rival[metric.key]
  if (mine === null || theirs === null) {
    if (mine === theirs) return { verdict: 'Neither is named', ahead: null }
    return mine === null
      ? { verdict: 'You are not named', ahead: false }
      : { verdict: 'Only you are named', ahead: true }
  }
  const lead = round1(metric.lowerIsBetter ? theirs - mine : mine - theirs)
  if (lead === 0) return { verdict: 'Level', ahead: null }
  return {
    verdict: `${metric.gap(Math.abs(lead))} ${lead > 0 ? 'ahead' : 'behind'}`,
    ahead: lead > 0,
  }
}

function line(data: CompetitorCompare, metric: Metric, side: 'you' | 'rival'): number[] {
  const sign = metric.lowerIsBetter ? -1 : 1
  return data.trend
    .map(point => point[side][metric.key])
    .filter((v): v is number => v !== null)
    .map(v => v * sign)
}

export function versusRows(data: CompetitorCompare): Versus[] {
  return METRICS.map(metric => {
    const show = (value: number | null): string => (value === null ? '–' : metric.show(value))
    const trend = { you: line(data, metric, 'you'), rival: line(data, metric, 'rival') }
    const drawn = trend.you.length > 1 && trend.rival.length === trend.you.length
    return {
      key: metric.key,
      label: metric.label,
      help: metric.help,
      you: show(data.you[metric.key]),
      rival: show(data.rival[metric.key]),
      ...verdict(metric, data.you, data.rival),
      trend: drawn ? trend : { you: [], rival: [] },
    }
  })
}

// ── Prompt gap ──────────────────────────────────────────────────────────────

export type Gap = 'missing' | 'weak' | 'strong' | 'unique' | 'neither'

/** Which of the two brands an answer names, and which comes first. */
export function gapOf({ you, rival }: Pick<ComparedAnswer, 'you' | 'rival'>): Gap {
  if (you === null) return rival === null ? 'neither' : 'missing'
  if (rival === null) return 'unique'
  return rival < you ? 'weak' : 'strong'
}

export interface GapTile {
  gap: Gap
  label: string
  note: string
  answers: ComparedAnswer[]
}

/** Every answer falls in exactly one tile, so the tiles add up to all the answers. */
export function gapTiles(answers: ComparedAnswer[], rival: string): GapTile[] {
  const tiles: Omit<GapTile, 'answers'>[] = [
    { gap: 'missing', label: 'Missing', note: `Only ${rival} named` },
    { gap: 'weak', label: 'Weak', note: `Both named, ${rival} higher` },
    { gap: 'strong', label: 'Strong', note: 'Both named, you higher' },
    { gap: 'unique', label: 'Unique', note: 'Only you named' },
    { gap: 'neither', label: 'Neither', note: 'Neither of you named' },
  ]
  return tiles.map(tile => ({ ...tile, answers: answers.filter(a => gapOf(a) === tile.gap) }))
}

export interface PromptGapRow {
  id: number
  text: string
  /** One answer per engine, in the order of `enginesIn`. */
  answers: (ComparedAnswer | undefined)[]
}

/** The engines that answered, in the usual order. */
export function enginesIn(answers: ComparedAnswer[]): string[] {
  const seen = new Set(answers.map(a => a.engine))
  return [
    ...ENGINE_ORDER.filter(e => seen.has(e)),
    ...[...seen].filter(e => !ENGINE_ORDER.includes(e)).sort((a, b) => a.localeCompare(b)),
  ]
}

const LEAD: Record<Gap, number> = { missing: 2, weak: 1, neither: 0, strong: -1, unique: -2 }

/** Prompts with the competitor's biggest lead first; prompts naming neither come last. */
export function promptGapRows(data: CompetitorCompare): PromptGapRow[] {
  const engines = enginesIn(data.answers)
  const rows = data.prompts.map(prompt => {
    const own = data.answers.filter(a => a.prompt === prompt.id)
    return {
      row: { ...prompt, answers: engines.map(e => own.find(a => a.engine === e)) },
      lead: own.reduce((sum, a) => sum + LEAD[gapOf(a)], 0),
      silent: own.every(a => gapOf(a) === 'neither'),
    }
  })
  return rows
    .sort((a, b) => Number(a.silent) - Number(b.silent) || b.lead - a.lead)
    .map(({ row }) => row)
}

// ── Their content ───────────────────────────────────────────────────────────

const KIND_LABELS: Record<RivalPage['kind'], string> = {
  guide: 'Guides & blog',
  product: 'Product pages',
  tool: 'Tools & calculators',
  comparison: 'Comparisons',
  home: 'Homepage',
  other: 'Other pages',
}

export interface KindRow {
  kind: RivalPage['kind']
  label: string
  citations: number
}

/** Citations per kind of page, most first. */
export function kindRows(pages: RivalPage[]): KindRow[] {
  const totals = new Map<RivalPage['kind'], number>()
  for (const page of pages) totals.set(page.kind, (totals.get(page.kind) ?? 0) + page.citations)
  return [...totals.entries()]
    .map(([kind, citations]) => ({ kind, label: KIND_LABELS[kind], citations }))
    .sort((a, b) => b.citations - a.citations)
}

/** "groww.in/blog/what-is-sip": a page's address without the protocol. */
export function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

// ── Sources ─────────────────────────────────────────────────────────────────

export interface SiteRow {
  site: string
  you: number
  rival: number
  /** Pages naming the competitor first, then the ones used in most answers. */
  pages: SourcePage[]
}

const count = (pages: SourcePage[], side: 'you' | 'rival'): number =>
  pages.filter(p => p[side]).length

function grouped<K>(pages: SourcePage[], keyOf: (page: SourcePage) => K): Map<K, SourcePage[]> {
  const groups = new Map<K, SourcePage[]>()
  for (const page of pages) groups.set(keyOf(page), [...(groups.get(keyOf(page)) ?? []), page])
  return groups
}

/** Sites by how many more pages name the competitor than you. */
export function siteRows(pages: SourcePage[]): SiteRow[] {
  return [...grouped(pages, p => p.site).entries()]
    .map(([site, list]) => ({
      site,
      you: count(list, 'you'),
      rival: count(list, 'rival'),
      pages: [...list].sort((a, b) => Number(b.rival) - Number(a.rival) || b.answers - a.answers),
    }))
    .sort((a, b) => b.rival - b.you - (a.rival - a.you) || b.rival - a.rival)
}

export interface TypeRow {
  /** Null: not sorted into a type yet. */
  type: string | null
  you: number
  rival: number
}

const MAX_TYPES = 5

/** Pages naming each brand per type of site, biggest types first. */
export function typeRows(pages: SourcePage[]): TypeRow[] {
  return [...grouped(pages, p => p.type).entries()]
    .filter(([type]) => type !== null)
    .map(([type, list]) => ({ type, you: count(list, 'you'), rival: count(list, 'rival') }))
    .sort((a, b) => b.you + b.rival - (a.you + a.rival))
    .slice(0, MAX_TYPES)
}

// ── Site audit ──────────────────────────────────────────────────────────────

/** The total, or a dash when the pages couldn't be read: a score from half the pillars misleads. */
export function auditTotal(side: AuditSide | null): string {
  return side && side.value !== null && side.unread === '' ? String(Math.round(side.value)) : '–'
}

export interface AuditCheck {
  label: string
  you: string
  rival: string
  /** How far the competitor is ahead, in points; null when either couldn't be checked. */
  gap: number | null
}

export interface AuditRow {
  key: string
  label: string
  you: number | null
  rival: number | null
  checks: AuditCheck[]
  /** The check that separates the two sites most; null when none does. */
  main: AuditCheck | null
  /** Why the competitor has no score; empty when it has one. */
  reason: string
}

/** The checks are worded for your own site; here one line covers both sites. */
const NEUTRAL: [RegExp, string][] = [
  [/ for you$/, ''],
  [/ names your brand$/, ' names the brand'],
  [/ that mention your brand$/, ' that mention the brand'],
  [/ that mention you$/, ' that mention the brand'],
  [/^Links to your official profiles$/, 'Links to official profiles'],
  [/^Sites linking to you$/, 'Sites linking to the site'],
  [/ on your site$/, ' on the site'],
  [/^Your pages answer your tracked prompts$/, 'Pages answer your tracked prompts'],
  [/^Others mention you on /, 'Others mention the brand on '],
  [/^Your site among AI's sources$/, "The site among AI's sources"],
  [/^AI engines that name you$/, 'AI engines that name the brand'],
]

export function neutralLabel(label: string): string {
  const rule = NEUTRAL.find(([pattern]) => pattern.test(label))
  return rule ? label.replace(rule[0], rule[1]) : label
}

type Check = AuditSide['pillars'][number]['checks'][number]

function result(check: Check | undefined): string {
  if (!check || check.value === null) return 'Not checked'
  if (check.detail) return check.detail
  if (check.value === 100) return 'Yes'
  return check.value === 0 ? 'No' : `${check.value} of 100`
}

function auditCheck(label: string, mine?: Check, theirs?: Check): AuditCheck {
  const [you, rival] = [mine?.value ?? null, theirs?.value ?? null]
  const gap = you === null || rival === null ? null : rival - you
  const words = { you: result(mine), rival: result(theirs) }
  // "10 prompts compared" twice hides which site did better: give the scores instead.
  const same = gap !== null && gap !== 0 && words.you === words.rival
  return {
    label: neutralLabel(label),
    ...(same ? { you: `${you} of 100`, rival: `${rival} of 100` } : words),
    gap,
  }
}

type Pillar = AuditSide['pillars'][number]

/** Every check either site has, matched by name. */
function pairedChecks(mine: Check[] = [], theirs: Check[] = []): AuditCheck[] {
  const labels = [...new Set([...mine, ...theirs].map(c => c.label))]
  return labels.map(name =>
    auditCheck(
      name,
      mine.find(c => c.label === name),
      theirs.find(c => c.label === name),
    ),
  )
}

function auditRow({ key, label }: Pillar, mine?: Pillar, theirs?: Pillar): AuditRow {
  const checks = pairedChecks(mine?.checks, theirs?.checks)
  const [main = null] = checks
    .filter(c => c.gap !== null && c.gap !== 0)
    .sort((a, b) => Math.abs(b.gap ?? 0) - Math.abs(a.gap ?? 0))
  return {
    key,
    label,
    you: mine?.score ?? null,
    rival: theirs?.score ?? null,
    checks,
    main,
    reason: theirs?.reason ?? '',
  }
}

/** The ten pillars of both sites side by side. */
export function auditRows(you: AuditSide | null, rival: AuditSide | null): AuditRow[] {
  const pillars = (rival ?? you)?.pillars ?? []
  return pillars.map(pillar =>
    auditRow(
      pillar,
      you?.pillars.find(p => p.key === pillar.key),
      rival?.pillars.find(p => p.key === pillar.key),
    ),
  )
}

export interface BotRow {
  bot: string
  engine: string
  you: boolean | null
  rival: boolean | null
}

type Bot = AuditSide['bots'][number]

/** Let in: robots.txt allows it and the site didn't refuse its visit. Null: couldn't be told. */
function letIn(bot: Bot | undefined): boolean | null {
  if (!bot) return null
  if (bot.allowed === false || bot.access === 'blocked' || bot.access === 'challenge') return false
  if (bot.access === 'rule_only') return bot.allowed // a robots.txt setting, not a visitor
  return bot.access === 'unknown' ? null : true
}

/** Bots one of the sites keeps out come first. */
export function botRows(you: AuditSide | null, rival: AuditSide | null): BotRow[] {
  const all = (rival?.bots.length ? rival : you)?.bots ?? []
  const rows = all.map(({ bot, engine }) => ({
    bot,
    engine,
    you: letIn(you?.bots.find(b => b.bot === bot)),
    rival: letIn(rival?.bots.find(b => b.bot === bot)),
  }))
  const shut = (row: BotRow): number => Number(row.you === false) * 2 + Number(row.rival === false)
  return rows.sort((a, b) => shut(b) - shut(a))
}
