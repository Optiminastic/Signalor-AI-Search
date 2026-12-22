import { CodePanel } from '@/features/site/components/tools/code-panel'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import { ToolSection } from '@/features/site/components/tools/tool-section'

const EXAMPLE = `# Acme Running

> Acme makes trail and road running shoes, sold online and in 40 stores across the UK.

## Key pages

- [Pricing](https://acme.com/pricing): Plans, delivery costs and returns.
- [About](https://acme.com/about): Who we are and where the shoes are made.

## Policies

- [Returns](https://acme.com/returns): 60-day returns on unworn shoes.

## Optional

- [Careers](https://acme.com/careers): Open roles.
`

const PARTS = [
  { part: 'Heading', rule: 'Required', body: 'One H1 with the name of your site or brand.' },
  {
    part: 'Summary',
    rule: 'Recommended',
    body: 'A blockquote of one or two sentences on what you do.',
  },
  {
    part: 'Sections',
    rule: 'Recommended',
    body: 'H2 groups of links, each with a short note on what the page holds.',
  },
]

const FILES = [
  [
    'llms.txt',
    'AI tools and assistants',
    'Markdown',
    'Points to your most useful pages, with notes',
  ],
  ['robots.txt', 'All crawlers', 'Plain-text rules', 'Says which bots may fetch which paths'],
  ['sitemap.xml', 'Search engines', 'XML', 'Lists every page you want indexed'],
]

const INCLUDE = [
  [
    'Include',
    'Pages that explain what you do, pricing, docs and help, key policies, your best guides.',
  ],
  [
    'Leave out',
    'Login, cart, checkout and thank-you pages, search results, tag archives, duplicate or outdated pages.',
  ],
]

const WRITING = [
  {
    title: 'State facts',
    body: 'Say what the page holds: "Plans from $29 a month", not "Discover our amazing plans".',
  },
  { title: 'Keep notes short', body: 'One sentence per link. The page itself carries the detail.' },
  {
    title: 'Match your site',
    body: 'Use the same names and numbers as the pages, so tools never see two versions.',
  },
]

function FileParts(): React.JSX.Element {
  return (
    <ToolSection
      id="what-goes-in"
      eyebrow="The format"
      title="What goes in an llms.txt file"
      intro={
        <p>
          llms.txt is a Markdown file at the root of your site, proposed in 2024 by Jeremy Howard.
          It's a community proposal, not an official standard, and no AI company has promised to
          read it. Our generator follows the llmstxt.org format.
        </p>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <dl className="divide-border ring-border divide-y rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
          {PARTS.map(p => (
            <div key={p.part} className="px-5 py-4">
              <dt className="text-foreground flex items-center gap-2 text-[15px] font-semibold">
                {p.part}
                <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase">
                  {p.rule}
                </span>
              </dt>
              <dd className="text-muted-foreground mt-1 text-[13px] leading-relaxed">{p.body}</dd>
            </div>
          ))}
        </dl>
        <CodePanel filename="example llms.txt" code={EXAMPLE} />
      </div>
    </ToolSection>
  )
}

function FileComparison(): React.JSX.Element {
  return (
    <ToolSection id="compare-files" eyebrow="Compared" title="llms.txt, robots.txt and sitemap.xml">
      <div className="ring-border overflow-x-auto rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
        <table className="w-full min-w-[36rem] text-left text-[13px]">
          <thead className="border-border text-muted-foreground border-b text-[11px] tracking-[0.12em] uppercase">
            <tr>
              {['File', 'Main reader', 'Format', 'Purpose'].map(h => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {FILES.map(([file, reader, format, purpose]) => (
              <tr key={file}>
                <th scope="row" className="text-foreground px-4 py-3 font-mono font-semibold">
                  {file}
                </th>
                <td className="text-muted-foreground px-4 py-3">{reader}</td>
                <td className="text-muted-foreground px-4 py-3">{format}</td>
                <td className="text-muted-foreground px-4 py-3">{purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolSection>
  )
}

function Publishing(): React.JSX.Element {
  return (
    <ToolSection
      id="publish"
      eyebrow="Publishing"
      title="Where the file goes, and what llms-full.txt is"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {INCLUDE.map(([label, body]) => (
          <div key={label} className="rounded-xl border border-black/8 bg-white p-5">
            <h3 className="text-foreground text-[15px] font-semibold">{label}</h3>
            <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">{body}</p>
          </div>
        ))}
        <div className="rounded-xl border border-black/8 bg-white p-5">
          <h3 className="text-foreground text-[15px] font-semibold">Publish it at the root</h3>
          <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">
            Upload it so it opens at yourbrand.com/llms.txt as plain text. On WordPress, Shopify or
            Webflow, a file upload or redirect does it. Update it when key pages change.
          </p>
        </div>
        <div className="rounded-xl border border-black/8 bg-white p-5">
          <h3 className="text-foreground text-[15px] font-semibold">llms-full.txt</h3>
          <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">
            An optional companion with the full text of your key pages in one file, mostly used by
            docs sites. Start with llms.txt; add llms-full.txt only if you have docs worth it.
          </p>
        </div>
      </div>
      <p className="text-muted-foreground mt-6 max-w-2xl text-sm leading-relaxed">
        <span className="text-foreground font-semibold">Is it worth adding?</span> It takes ten
        minutes and does no harm, but it's small housekeeping, not a growth strategy. Being cited by
        AI still comes from clear pages, crawler access and a good reputation.
      </p>
    </ToolSection>
  )
}

/** Guide sections under the llms.txt generator. */
export function LlmsTxtGuide(): React.JSX.Element {
  return (
    <>
      <FileParts />
      <FileComparison />
      <Publishing />
      <ToolSection id="writing" eyebrow="Writing" title="Writing good link notes">
        <ul className="grid gap-4 sm:grid-cols-3">
          {WRITING.map(w => (
            <li key={w.title} className="rounded-xl border border-black/8 bg-white p-5">
              <h3 className="text-foreground text-[15px] font-semibold">{w.title}</h3>
              <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">{w.body}</p>
            </li>
          ))}
        </ul>
      </ToolSection>
      <KeepExploring
        links={[
          {
            href: '/tools/ai-crawler-checker',
            title: 'AI crawler checker',
            description: 'See which AI bots your robots.txt lets in and which it turns away.',
          },
          {
            href: '/tools/url-analyzer',
            title: 'Free GEO score',
            description: 'Score any page for how ready it is to be cited by AI answers.',
          },
          {
            href: '/tools',
            title: 'All free tools',
            description: 'Schema validator, domain rating, competitor analysis and more.',
          },
        ]}
      />
    </>
  )
}
