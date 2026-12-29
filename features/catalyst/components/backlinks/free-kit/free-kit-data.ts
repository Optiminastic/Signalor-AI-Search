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

/** What differs per profile; the steps every profile shares are added once below. */
interface KitSeed extends Omit<KitSite, 'steps'> {
  /** Steps specific to this site. */
  own: string[]
  /** Whether the profile can carry a link and logo (a Q&A answer, for one, cannot). */
  linksBack: boolean
}

const CONSISTENCY_STEP =
  'Use the same brand name, website address and short description as on your site'
const LINK_STEP = 'Link back to your website and add your logo'

/**
 * The free foundation kit: profiles that cost nothing and that AI engines and buyers
 * look at when they check a brand out. Signalor does not log in to these sites for you,
 * so each one is a short checklist you do yourself.
 */
const SEEDS: KitSeed[] = [
  {
    id: 'g2',
    name: 'G2',
    url: 'https://sell.g2.com',
    kind: 'Software review site',
    why: 'Buyers compare software here, and AI answers often cite it for "best tool" questions.',
    own: [
      'Search for your product, then claim the listing or add it if it is missing',
      'Verify with a work email on your own domain',
      'Ask three happy customers for a review',
    ],
    linksBack: false,
  },
  {
    id: 'capterra',
    name: 'Capterra',
    url: 'https://www.capterra.com/vendors',
    kind: 'Software directory',
    why: 'A large directory that buyers use to shortlist tools by category.',
    own: [
      'Create a vendor account and add your product',
      'Pick the categories your buyers would search',
      'Add screenshots and pricing',
    ],
    linksBack: false,
  },
  {
    id: 'trustpilot',
    name: 'Trustpilot',
    url: 'https://business.trustpilot.com',
    kind: 'Customer review site',
    why: 'Shows real customer reviews next to your brand name.',
    own: ['Claim your business profile with a work email', 'Invite recent customers to review you'],
    linksBack: true,
  },
  {
    id: 'crunchbase',
    name: 'Crunchbase',
    url: 'https://www.crunchbase.com',
    kind: 'Company database',
    why: 'A reference page for who you are, when you started and who runs the company.',
    own: [
      'Find your company page, or add it',
      'Claim it and fill in the founding date, team and what you do',
    ],
    linksBack: true,
  },
  {
    id: 'alternativeto',
    name: 'AlternativeTo',
    url: 'https://alternativeto.net',
    kind: 'Alternatives directory',
    why: 'People search here for an alternative to a rival, so you can show up beside it.',
    own: [
      'Submit your product',
      'Tag the rivals you are an alternative to',
      'Add a few screenshots',
    ],
    linksBack: false,
  },
  {
    id: 'behance',
    name: 'Behance',
    url: 'https://www.behance.net',
    kind: 'Portfolio site',
    why: 'A visual profile that links to your site and shows your work.',
    own: [
      'Create the profile under your brand name',
      'Publish one project that shows your product or work',
    ],
    linksBack: true,
  },
  {
    id: 'issuu',
    name: 'Issuu',
    url: 'https://issuu.com',
    kind: 'Publishing site',
    why: 'Lets you publish a PDF such as a guide or brochure that links back to you.',
    own: [
      'Create the account under your brand name',
      'Upload one useful guide or brochure as a PDF',
      'Add your website link in the description',
    ],
    linksBack: false,
  },
  {
    id: 'medium',
    name: 'Medium',
    url: 'https://medium.com',
    kind: 'Blogging platform',
    why: 'A place to publish a post that points readers and search engines to your site.',
    own: [
      'Create a publication or profile under your brand name',
      'Publish one helpful post that answers a question your buyers ask',
    ],
    linksBack: true,
  },
  {
    id: 'quora',
    name: 'Quora',
    url: 'https://www.quora.com',
    kind: 'Question and answer site',
    why: 'Questions here are often what people ask AI, so a clear answer can be picked up.',
    own: [
      'Create the profile and say plainly that you work at the brand',
      'Find three questions your buyers ask and answer them honestly',
      'Disclose your link instead of hiding it',
    ],
    linksBack: false,
  },
]

function withSharedSteps({ own, linksBack, ...site }: KitSeed): KitSite {
  return { ...site, steps: [...own, CONSISTENCY_STEP, ...(linksBack ? [LINK_STEP] : [])] }
}

export const FREE_KIT: KitSite[] = SEEDS.map(withSharedSteps)
