import type { ExploreLink } from '@/features/site/components/tools/keep-exploring'
import type { BoardPanel, FeatureBlock } from '@/features/site/lib/feature-pages/types'

/** Copy for /tools/sitemap-generator, shown with the same blocks as the feature pages. */

export const SITEMAP_EXAMPLE: BoardPanel[] = [
  {
    title: 'In your sitemap',
    rows: [
      { label: 'Homepage', meta: 'store.example/', value: 'Added', tone: 'good' },
      { label: 'Pricing', meta: 'store.example/pricing', value: 'Added', tone: 'good' },
      {
        label: 'Trail shoe',
        meta: 'store.example/products/trail-shoe',
        value: 'Added',
        tone: 'good',
      },
      { label: 'Size guide', meta: 'store.example/size-guide', value: 'Was missing', tone: 'warn' },
    ],
  },
  {
    title: 'Left out',
    rows: [
      { label: 'Old offer', meta: 'store.example/old-offer', value: 'Broken', tone: 'bad' },
      { label: 'Summer sale', meta: 'store.example/summer', value: 'Redirect', tone: 'neutral' },
      { label: 'Test page', meta: 'store.example/test', value: 'Noindex', tone: 'neutral' },
      { label: 'Cart', meta: 'store.example/cart', value: 'Private', tone: 'neutral' },
    ],
  },
]

export const SITEMAP_BLOCKS: FeatureBlock[] = [
  {
    kind: 'prose',
    id: 'sitemap-what',
    eyebrow: 'The basics',
    title: 'What is a sitemap?',
    paragraphs: [
      'A sitemap is a file that lists the pages you want search engines to find. It helps most when your site is new, large, or has pages that few other pages link to.',
      'It helps search engines discover a page. It does not promise that the page will be indexed or ranked.',
    ],
  },
  {
    kind: 'table',
    id: 'how-pages-are-chosen',
    eyebrow: 'How it works',
    title: 'How we choose the pages',
    intro:
      'We start at your homepage, follow the links to your other pages, and add the addresses in your current sitemap. Then we open each page and decide.',
    head: ['What we find', 'In your sitemap?', 'Why'],
    rows: [
      ['A page that opens normally', 'Yes', 'Search engines can read it.'],
      ['A broken page', 'No', 'It would send search engines to an error.'],
      ['A redirect', 'No', 'We check the page it leads to instead.'],
      ['A page marked "noindex"', 'No', 'The page asks not to be listed.'],
      ['A copy of another page', 'No', 'Its canonical tag names the main page, which we check.'],
      ['A page your robots.txt blocks', 'No', 'We follow the same rule and never open it.'],
      ['Login, cart and search pages', 'No', 'They have no place in search results.'],
    ],
  },
  {
    kind: 'copy',
    id: 'sitemap-example',
    eyebrow: 'Example',
    title: 'What the file looks like',
    intro: 'One entry for each page, with the date it last changed when the page states one.',
    text: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://store.example/</loc>
    <lastmod>2026-12-01</lastmod>
  </url>
  <url>
    <loc>https://store.example/pricing</loc>
  </url>
</urlset>`,
    note: 'We leave out the priority and changefreq tags, because Google says it ignores both.',
  },
  {
    kind: 'steps',
    id: 'publish',
    eyebrow: 'Publishing',
    title: 'How to publish your sitemap',
    intro: [
      'Shopify, WordPress and Webflow can make a sitemap for you and keep it up to date. There, use this tool to see which pages that sitemap misses.',
    ],
    heading: 'Three steps',
    steps: [
      {
        title: 'Upload the file',
        body: 'Put sitemap.xml in the main folder of your site, so it opens at yourbrand.com/sitemap.xml.',
      },
      {
        title: 'Name it in robots.txt',
        body: 'Add the line "Sitemap: https://yourbrand.com/sitemap.xml" so every crawler can find it.',
      },
      {
        title: 'Submit it',
        body: 'Add the address under Sitemaps in Google Search Console and in Bing Webmaster Tools.',
      },
    ],
  },
]

export const SITEMAP_EXPLORE: ExploreLink[] = [
  {
    href: '/tools/ai-crawler-checker',
    title: 'AI crawler checker',
    description: 'See which AI bots your robots.txt lets in and which it turns away.',
  },
  {
    href: '/tools/llms-txt-generator',
    title: 'llms.txt generator',
    description: 'Point AI tools to your most useful pages with a ready-made file.',
  },
  {
    href: '/tools/url-analyzer',
    title: 'Free GEO score',
    description: 'Score any page for how ready it is to be cited by AI answers.',
  },
]
