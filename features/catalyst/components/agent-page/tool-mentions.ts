/**
 * Finding the products a text names, so their logos can be shown beside them.
 * Names are matched exactly as written (capitals included), so "buffer time" or
 * "a hunter" is never mistaken for a product.
 */

const APP_LOGOS = 'https://logos.composio.dev/api'

const LOGOS: Record<string, string> = {
  Gmail: '/logos/gmail.svg',
  'Google Search Console': '/logos/search-console.svg',
  'Search Console': '/logos/search-console.svg',
  GSC: '/logos/search-console.svg',
  'Google Analytics': '/logos/google-analytics.svg',
  GA4: '/logos/google-analytics.svg',
  'Google Business Profile': '/logos/google.svg',
  'Google Docs': `${APP_LOGOS}/googledocs`,
  'Google Doc': `${APP_LOGOS}/googledocs`,
  'Google Sheets': `${APP_LOGOS}/googlesheets`,
  'Google Sheet': `${APP_LOGOS}/googlesheets`,
  'Google Drive': `${APP_LOGOS}/googledrive`,
  'Google Calendar': `${APP_LOGOS}/googlecalendar`,
  Google: '/logos/google.svg',
  Bing: '/logos/bing.svg',
  Hunter: '/logos/hunter.png',
  Apollo: '/logos/apollo.png',
  Buffer: '/logos/buffer.png',
  Semrush: '/logos/semrush.svg',
  Ahrefs: '/logos/ahrefs.png',
  Shopify: '/logos/shopify.svg',
  WooCommerce: `${APP_LOGOS}/woocommerce`,
  WordPress: '/logos/wordpress.svg',
  Webflow: '/logos/webflow.svg',
  Framer: '/logos/framer.svg',
  Slack: '/logos/slack.svg',
  Zapier: '/logos/zapier.svg',
  Notion: `${APP_LOGOS}/notion`,
  HubSpot: `${APP_LOGOS}/hubspot`,
  Airtable: `${APP_LOGOS}/airtable`,
  GitHub: `${APP_LOGOS}/github`,
  LinkedIn: `${APP_LOGOS}/linkedin`,
  Instagram: `${APP_LOGOS}/instagram`,
  YouTube: `${APP_LOGOS}/youtube`,
  Reddit: `${APP_LOGOS}/reddit`,
  ChatGPT: '/logos/chatgpt.svg',
  Claude: '/logos/claude.svg',
  Gemini: '/logos/gemini.svg',
  Perplexity: '/logos/perplexity.svg',
  Copilot: '/logos/copilot.svg',
  DeepSeek: '/logos/deepseek.svg',
  Grok: '/logos/grok.svg',
}

/** Longest first, so "Google Docs" is found before "Google". */
const NAMES = Object.keys(LOGOS).sort((a, b) => b.length - a.length)
// Not inside a longer word, an address or a path ("Slackbot", "/Notion", "Notion.so").
const MENTION = new RegExp(`(?<![\\w./@-])(${NAMES.join('|')})(?![\\w@]|\\.\\w)`, 'g')

export interface TextPart {
  text: string
  /** Set when this part is a product's name. */
  logo?: string
}

/** The text cut into plain parts and product names, in order. */
export function splitMentions(text: string): TextPart[] {
  const parts: TextPart[] = []
  let end = 0
  for (const match of text.matchAll(MENTION)) {
    if (match.index > end) parts.push({ text: text.slice(end, match.index) })
    parts.push({ text: match[0], logo: LOGOS[match[0]] })
    end = match.index + match[0].length
  }
  if (end < text.length) parts.push({ text: text.slice(end) })
  return parts
}
