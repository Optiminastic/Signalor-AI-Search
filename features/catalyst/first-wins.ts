export type FirstWinId = 'bot-check' | 'fix-heading' | 'draft-page'

export interface FirstWin {
  id: FirstWinId
  title: string
  description: string
  cta: string
  href: string
  done: boolean
}

export interface FirstWinsInput {
  brandPath: (sub?: string) => string
  botChecked: boolean
  headingOrSchemaFixed: boolean
  hasFinishedDraft: boolean
}

/** The three quick wins a new brand is guided through, in order. */
export function buildFirstWins(input: FirstWinsInput): FirstWin[] {
  return [
    {
      id: 'bot-check',
      title: 'Run the bot check',
      description: 'See which AI engines can reach your site.',
      cta: 'Open bot check',
      href: input.brandPath('crawlers'),
      done: input.botChecked,
    },
    {
      id: 'fix-heading',
      title: 'Fix one H1 or schema issue',
      description: 'A small fix that AI engines read straight away.',
      cta: 'Open actions',
      href: input.brandPath('actions'),
      done: input.headingOrSchemaFixed,
    },
    {
      id: 'draft-page',
      title: 'Draft or enhance one page',
      description: 'Write a page that answers a prompt you are missing.',
      cta: 'Open Content',
      href: input.brandPath('optimisation'),
      done: input.hasFinishedDraft,
    },
  ]
}

/** A draft counts once the agent finished it; queued, generating and failed ones do not. */
export function hasFinishedDraft(statuses: readonly string[]): boolean {
  return statuses.some(s => s === 'ready' || s === 'published')
}
