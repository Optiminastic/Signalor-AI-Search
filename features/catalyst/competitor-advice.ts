/**
 * Competitors > Site audit: what the competitor does better, and the step that closes each gap.
 * Built only from checks measured on both sites. Pure: no React.
 */
import type { AuditCheck, AuditRow } from '@/features/catalyst/competitor-analysis'

/** A dashboard page and the words on its link. */
interface Place {
  page: string
  link: string
}

interface Advice {
  advice: string
  place: Place
}

export interface Lesson extends Advice {
  label: string
  you: string
  rival: string
}

const PAGES: Place = { page: 'content', link: 'Improve your pages' }
const OFF_SITE: Place = { page: 'backlinks', link: 'Find sites' }
const TASKS: Place = { page: 'tasks', link: 'See your actions' }
const SOCIAL: Place = { page: 'socials', link: 'Open socials' }

/** Keyed by the check's label as `auditRows` words it. Results, such as AI visibility, have none. */
const ADVICE: Record<string, Advice> = {
  'Websites that mention the brand': {
    advice: 'Get named on more sites in your field: guest posts, listings and partner pages.',
    place: OFF_SITE,
  },
  'Google shows a knowledge panel': {
    advice:
      'Use the same brand name, address and profiles everywhere, so Google can recognise you.',
    place: TASKS,
  },
  'Wikidata and Wikipedia': {
    advice: 'Add a Wikidata entry for your brand, backed by independent sources.',
    place: TASKS,
  },
  'Organization markup names the brand': {
    advice: 'Add Organization markup with your brand name to your homepage.',
    place: TASKS,
  },
  'Brand name in the homepage title or heading': {
    advice: 'Put your brand name in the homepage title or main heading.',
    place: PAGES,
  },
  'Links to official profiles': {
    advice: 'Link to your official social profiles from your homepage.',
    place: TASKS,
  },
  'About page': {
    advice: 'Publish an About page that says who you are and what you sell.',
    place: TASKS,
  },
  'Product pages state the price': {
    advice: 'Show the price as text on every product page.',
    place: PAGES,
  },
  'Product pages give specifications': {
    advice: 'Add a specifications table to each product page.',
    place: PAGES,
  },
  'Numbers, sources and quotes behind claims': {
    advice: 'Back your claims with numbers and links to their sources.',
    place: PAGES,
  },
  'Clear, deep pages': {
    advice:
      'Answer the main question first on each page, then go into detail under clear headings.',
    place: PAGES,
  },
  'Main pages with enough text': {
    advice: 'Add useful text to your thin pages, so AI has something to quote.',
    place: PAGES,
  },
  'Compares options for buyers': {
    advice: 'Publish a page that compares your product with the alternatives.',
    place: PAGES,
  },
  'Domain rating': {
    advice: 'Earn links from stronger sites. A few good ones count for more than many weak ones.',
    place: OFF_SITE,
  },
  'Sites linking to the site': {
    advice: 'Get links from more different sites.',
    place: OFF_SITE,
  },
  'News and blogs that mention the brand': {
    advice: 'Pitch a story or data to news sites and blogs in your field.',
    place: OFF_SITE,
  },
  'robots.txt lets AI bots in': {
    advice: 'Let the AI bots in through your robots.txt file.',
    place: TASKS,
  },
  'AI bots get the page when they visit': {
    advice: 'Allow AI bots in your firewall or CDN settings, where they are being refused.',
    place: TASKS,
  },
  'Main pages load and can be indexed': {
    advice: 'Fix pages that do not load, and remove noindex from pages that should be found.',
    place: TASKS,
  },
  'Key details visible without JavaScript': {
    advice: 'Serve prices and key details in the page itself. Most AI bots do not run JavaScript.',
    place: TASKS,
  },
  Sitemap: { advice: 'Publish a sitemap and name it in robots.txt.', place: TASKS },
  'Pages answer your tracked prompts': {
    advice: 'Answer your tracked prompts directly on your pages.',
    place: PAGES,
  },
  'Prompts with their own page': {
    advice: 'Write a page for each tracked prompt that has none.',
    place: PAGES,
  },
  'Structured data on your main pages': {
    advice: 'Add structured data to your main pages.',
    place: TASKS,
  },
  'The right markup for each page': {
    advice: 'Use the markup that fits each page, such as Product on product pages.',
    place: TASKS,
  },
  'Markup is filled in': { advice: 'Fill in the missing fields in your markup.', place: TASKS },
  'Markup matches what the page shows': {
    advice: 'Make your markup say the same as the page, such as the same price.',
    place: TASKS,
  },
  'Contact details': { advice: 'Show contact details on your site.', place: TASKS },
  'Privacy, terms and refund pages': {
    advice: 'Publish privacy, terms and refund pages, and link them in the footer.',
    place: TASKS,
  },
  'Named authors with a bio': {
    advice: 'Name the author on your articles and add a short bio.',
    place: PAGES,
  },
  'First-hand experience': {
    advice: 'Show your own experience: tests you ran, photos you took, results you saw.',
    place: PAGES,
  },
  'Reviews or ratings on the site': {
    advice: 'Show customer reviews on your product pages.',
    place: TASKS,
  },
  'Rating on review sites': {
    advice: 'Ask happy customers to review you on the review sites in your field.',
    place: OFF_SITE,
  },
  'Recently updated': { advice: 'Update your main pages and show the date.', place: PAGES },
  'Main pages updated in the past year': {
    advice: 'Refresh the main pages you have not touched in a year.',
    place: PAGES,
  },
  'Listed on review sites': {
    advice: 'Create a profile on the review sites in your field.',
    place: OFF_SITE,
  },
}

const MENTIONED_ON = /^Others mention the brand on (.+)$/

function adviceFor(label: string): Advice | null {
  const platform = MENTIONED_ON.exec(label)?.[1]
  if (platform) {
    return { advice: `Take part on ${platform}, so people there talk about you.`, place: SOCIAL }
  }
  return ADVICE[label] ?? null
}

/** A smaller lead than this, in points, is not worth copying. */
const MIN_GAP = 10
const MAX_LESSONS = 5

function leads(check: AuditCheck): check is AuditCheck & { gap: number } {
  return check.gap !== null && check.gap >= MIN_GAP
}

/** The competitor's biggest leads that you can act on, widest first. */
export function lessons(rows: AuditRow[]): Lesson[] {
  return rows
    .flatMap(row => row.checks)
    .filter(leads)
    .sort((a, b) => b.gap - a.gap)
    .flatMap(({ label, you, rival }) => {
      const found = adviceFor(label)
      return found ? [{ label, you, rival, ...found }] : []
    })
    .slice(0, MAX_LESSONS)
}
