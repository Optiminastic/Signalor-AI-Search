/** Pure helpers for Signals > AI mentions: platform names, changes and compact numbers. */
import type { AiMentionsLatest } from '@/lib/api/ai-mentions'

const PLATFORM_LABELS: Record<string, string> = {
  chat_gpt: 'ChatGPT',
  google: 'Google AI Overview',
}

export function platformLabel(platform: string): string {
  return PLATFORM_LABELS[platform] ?? platform
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

/** "+12%" against last week's mentions; null when there's no previous week or it was 0. */
export function mentionsChange(latest: AiMentionsLatest): string | null {
  const before = latest.previous?.mentions
  if (!before) return null
  const pct = Math.round(((latest.mentions - before) / before) * 100)
  return `${pct > 0 ? '+' : ''}${pct}% vs last week`
}

/** "+3.1 pts" share change; null when either week had no competitors to compare with. */
export function shareChange(latest: AiMentionsLatest): string | null {
  const before = latest.previous?.share
  if (latest.share === null || before === null || before === undefined) return null
  const diff = Math.round((latest.share - before) * 10) / 10
  return `${diff > 0 ? '+' : ''}${diff} pts vs last week`
}

/** Who the answer named: on "Questions you're in" that's always you first; on Gaps, competitors only. */
export function namedIn(competitors: string[], brand: string, includeBrand: boolean): string[] {
  return includeBrand ? [brand, ...competitors] : competitors
}
