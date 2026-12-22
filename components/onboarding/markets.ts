/** General regions the owner picks from in onboarding; prompts and competitors follow it. */
export const MARKETS = [
  'Global',
  'United States',
  'Canada',
  'North America',
  'Latin America',
  'United Kingdom',
  'Europe',
  'Middle East',
  'Africa',
  'India',
  'South Asia',
  'Southeast Asia',
  'East Asia',
  'Australia & New Zealand',
] as const

const ALIASES: Record<string, string> = {
  us: 'United States',
  usa: 'United States',
  'u.s.': 'United States',
  'united states of america': 'United States',
  america: 'United States',
  uk: 'United Kingdom',
  'great britain': 'United Kingdom',
  britain: 'United Kingdom',
  england: 'United Kingdom',
  eu: 'Europe',
  'european union': 'Europe',
  worldwide: 'Global',
  international: 'Global',
  global: 'Global',
  uae: 'Middle East',
  gcc: 'Middle East',
  apac: 'Southeast Asia',
  australia: 'Australia & New Zealand',
  'new zealand': 'Australia & New Zealand',
}

/** A drafted market ("USA", "india") as one of MARKETS when it matches one, else as written. */
export function toMarket(value: string): string {
  const text = value.trim()
  const key = text.toLowerCase()
  const listed = MARKETS.find(m => m.toLowerCase() === key)
  return listed ?? ALIASES[key] ?? text
}

/** The options to show: MARKETS, plus the current value first when it isn't one of them. */
export function marketOptions(current: string): string[] {
  const all: string[] = [...MARKETS]
  return current && !all.includes(current) ? [current, ...all] : all
}
