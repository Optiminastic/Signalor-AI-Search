import { z } from 'zod'

import seeds from '@/features/catalyst/components/backlinks/free-kit/free-kit.json'

/** One free profile worth claiming: where it is and the steps to claim it yourself. */
export interface KitSite {
  id: string
  name: string
  url: string
  /** What the profile is, in a few plain words. */
  kind: string
  /** Why it is worth the time. */
  why: string
  steps: string[]
}

/**
 * What differs per profile (kept in `free-kit.json`); the steps every profile shares are
 * added once below. Signalor does not log in to these sites for you, so each profile is a
 * short checklist you do yourself.
 */
const seedSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    url: z.string().url(),
    kind: z.string(),
    why: z.string(),
    /** Steps specific to this site. */
    own: z.array(z.string()).min(1),
    /** Whether the profile can carry a link and logo (a Q&A answer, for one, cannot). */
    linksBack: z.boolean(),
  }),
)

const CONSISTENCY_STEP =
  'Use the same brand name, website address and short description as on your site'
const LINK_STEP = 'Link back to your website and add your logo'

function withSharedSteps({ own, linksBack, ...site }: z.infer<typeof seedSchema>[number]): KitSite {
  return { ...site, steps: [...own, CONSISTENCY_STEP, ...(linksBack ? [LINK_STEP] : [])] }
}

/** The free foundation kit: profiles that cost nothing and that AI engines and buyers check. */
export const FREE_KIT: KitSite[] = seedSchema.parse(seeds).map(withSharedSteps)
