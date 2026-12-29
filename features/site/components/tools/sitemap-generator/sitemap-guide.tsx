import { CodePanel } from '@/features/site/components/tools/code-panel'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import { ToolSection } from '@/features/site/components/tools/tool-section'

const EXAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://acme.example/</loc>
    <lastmod>2026-12-01</lastmod>
  </url>
  <url>
    <loc>https://acme.example/pricing</loc>
  </url>
</urlset>
`

const PARTS = [
  {
    part: '<loc>',
    rule: 'Required',
    body: 'The full address of the page, starting with https://.',
  },
  {
    part: '<lastmod>',
    rule: 'Optional',
    body: 'The day the page last changed. We add it only when the page states a date itself.',
  },
  {
    part: '<priority> and <changefreq>',
    rule: 'Left out',
    body: 'Google says it ignores both, so we keep them out of your file.',
  },
]

const RULES = [
  ['A page that opens normally', 'Goes in'],
  ['A broken page or a redirect', 'Left out'],
  ['A page marked "noindex"', 'Left out'],
  ['A copy whose canonical tag names another page', 'Left out, the main page goes in'],
  ['A page your robots.txt blocks', 'Left out, and we never open it'],
  ['Login, cart, checkout and search pages', 'Left out, and we never open them'],
]

const STEPS = [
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
]

function FileParts(): React.JSX.Element {
  return (
    <ToolSection
      id="what-goes-in"
      eyebrow="The format"
      title="What is in a sitemap.xml file"
      intro={
        <p>
          A sitemap lists the pages you want search engines to find. It helps them discover pages,
          but it does not promise that a page will be indexed or ranked.
        </p>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <dl className="divide-border ring-border divide-y rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
          {PARTS.map(p => (
            <div key={p.part} className="px-5 py-4">
              <dt className="text-foreground flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                {p.part}
                <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[11px] font-semibold">
                  {p.rule}
                </span>
              </dt>
              <dd className="text-muted-foreground mt-1 text-[13px] leading-relaxed">{p.body}</dd>
            </div>
          ))}
        </dl>
        <CodePanel filename="example sitemap.xml" code={EXAMPLE} />
      </div>
    </ToolSection>
  )
}

function PageRules(): React.JSX.Element {
  return (
    <ToolSection
      id="how-pages-are-chosen"
      eyebrow="How it works"
      title="How we choose the pages"
      intro={
        <p>
          We start at your homepage, follow the links to your other pages, and add the addresses in
          your current sitemap. Then we open each page and decide.
        </p>
      }
    >
      <dl className="divide-border ring-border divide-y rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
        {RULES.map(([found, answer]) => (
          <div key={found} className="grid gap-1 px-5 py-3.5 text-sm sm:grid-cols-2 sm:gap-6">
            <dt className="text-foreground font-medium">{found}</dt>
            <dd className="text-muted-foreground">{answer}</dd>
          </div>
        ))}
      </dl>
    </ToolSection>
  )
}

function Publishing(): React.JSX.Element {
  return (
    <ToolSection id="publish" eyebrow="Publishing" title="How to publish your sitemap">
      <ol className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="rounded-xl border border-black/8 bg-white p-5">
            <h3 className="text-foreground text-[15px] font-semibold">
              {i + 1}. {step.title}
            </h3>
            <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">{step.body}</p>
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground mt-6 max-w-2xl text-sm leading-relaxed">
        <span className="text-foreground font-semibold">On Shopify, WordPress or Webflow?</span>{' '}
        They can make a sitemap for you and keep it up to date. Use this tool to see which pages
        that sitemap misses.
      </p>
    </ToolSection>
  )
}

/** Guide sections under the sitemap generator. */
export function SitemapGuide(): React.JSX.Element {
  return (
    <>
      <PageRules />
      <FileParts />
      <Publishing />
      <KeepExploring
        links={[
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
            href: '/features/sitemap-audit',
            title: 'Sitemap Audit',
            description: 'Compare your sitemap with your live pages and get the fix for each gap.',
          },
        ]}
      />
    </>
  )
}
