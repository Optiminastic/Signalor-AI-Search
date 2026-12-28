import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'

/** Whose bot it is, for the services we have no logo file of. */
const SITE: Record<string, string> = {
  'Google Search': 'google.com',
  Apple: 'apple.com',
  'Meta AI': 'meta.com',
  Amazon: 'amazon.com',
}

/** The logo of the AI service a bot works for. */
export function BotEngineLogo({ engine }: { engine: string }): JSX.Element {
  const domain = SITE[engine]
  if (!domain) return <EngineLogo name={engine} size={16} />
  return <BrandFavicon domain={domain} name={engine} color="var(--cat-ink-3)" size={16} />
}
