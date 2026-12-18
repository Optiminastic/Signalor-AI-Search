import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import { CodePanel } from '@/features/site/components/tools/code-panel'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import { AI_CRAWLERS } from '@/features/site/lib/ai-crawlers'

const EXAMPLE_ROBOTS = `# Let AI search tools find and cite your pages
User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
Allow: /

# Keep your pages out of model training
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
Disallow: /

# Everyone else
User-agent: *
Disallow: /admin/

Sitemap: https://yourbrand.com/sitemap.xml
`

const MISTAKES = [
  {
    title: 'Blocking everything by accident',
    body: 'A leftover "Disallow: /" under User-agent: * from a staging site keeps every bot out, AI and search alike.',
  },
  {
    title: 'The file in the wrong place',
    body: 'Bots only read robots.txt at the root: yourbrand.com/robots.txt. A copy in /blog/ or on another subdomain does nothing.',
  },
  {
    title: 'Rules in the wrong group',
    body: 'A bot follows only its own User-agent group when one exists. Rules you put under * no longer apply to a bot you named elsewhere.',
  },
  {
    title: 'Reading "allowed" as "cited"',
    body: 'Allowed means a bot may fetch your pages. Whether AI answers cite you depends on your content, links and reputation.',
  },
]

const STEPS = [
  {
    title: 'Add your file',
    body: 'Enter your website and we fetch /robots.txt, or paste the file to test changes before you publish them.',
  },
  {
    title: 'Read the verdicts',
    body: 'Each of the 12 bots gets Allowed, Partly blocked or Blocked, with the group and rule that decided it.',
  },
  {
    title: 'Fix and re-check',
    body: 'Change the rules, paste the new file here to confirm, then publish it and check the live site again.',
  },
]

function BrowserExplainer(): React.JSX.Element {
  return (
    <ToolSection
      id="browser-view"
      eyebrow="Why check"
      title="A page opening in your browser doesn't mean AI can read it"
      intro={
        <p>
          Your browser is not a bot. AI crawlers announce themselves by name, and robots.txt can
          turn each one away while people still see the page. Firewalls and bot protection can block
          them too, so treat this check as the first of two: rules first, then server logs.
        </p>
      }
    >
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          [
            'Training bots',
            'Collect pages to train future models. Blocking them does not remove you from AI search.',
          ],
          [
            'Search bots',
            'Index pages so AI search can cite and link to them. Blocking them hides you from those answers.',
          ],
          [
            'User bots',
            'Open a page when someone asks an assistant about it. Blocking them breaks that request.',
          ],
        ].map(([term, desc]) => (
          <div key={term} className="rounded-xl border border-black/8 bg-white p-5">
            <dt className="text-foreground text-[15px] font-semibold">{term}</dt>
            <dd className="text-muted-foreground mt-2 text-[13px] leading-relaxed">{desc}</dd>
          </div>
        ))}
      </dl>
    </ToolSection>
  )
}

function BotTable(): React.JSX.Element {
  return (
    <ToolSection id="bot-table" eyebrow="The 12 bots" title="Which AI bots do what">
      <div className="ring-border overflow-x-auto rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
        <table className="w-full min-w-[44rem] text-left text-[13px]">
          <thead className="border-border text-muted-foreground border-b text-[11px] tracking-[0.12em] uppercase">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Bot
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Company
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                What it does
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                If you block it
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {AI_CRAWLERS.map(c => (
              <tr key={c.bot} className="align-top">
                <th
                  scope="row"
                  className="text-foreground px-4 py-3 font-mono font-semibold whitespace-nowrap"
                >
                  {c.bot}
                </th>
                <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">{c.owner}</td>
                <td className="text-muted-foreground px-4 py-3">{c.does}</td>
                <td className="text-muted-foreground px-4 py-3">{c.ifBlocked}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolSection>
  )
}

function ExampleFile(): React.JSX.Element {
  return (
    <ToolSection
      id="example-robots"
      eyebrow="Example"
      title="A robots.txt that welcomes AI search and opts out of training"
      intro={
        <p>
          Copy it, change the sitemap address, and drop any group you don't want. robots.txt is a
          request that well-behaved bots follow. It is not a security tool, so never rely on it to
          hide private pages.
        </p>
      }
    >
      <CodePanel filename="robots.txt" code={EXAMPLE_ROBOTS} />
    </ToolSection>
  )
}

interface CardListProps {
  items: Array<{ title: string; body: string }>
  numbered?: boolean
}

function CardList({ items, numbered = false }: CardListProps): React.JSX.Element {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
      {items.map((item, i) => (
        <li key={item.title} className="rounded-xl border border-black/8 bg-white p-5">
          {numbered && (
            <span className="text-primary-ink font-mono text-xs tabular-nums">0{i + 1}</span>
          )}
          <h3 className="text-foreground mt-1 text-[15px] font-semibold">{item.title}</h3>
          <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">{item.body}</p>
        </li>
      ))}
    </ol>
  )
}

/** Guide sections under the AI crawler checker: what each bot does, an example file, pitfalls. */
export function AiCrawlerGuide(): React.JSX.Element {
  return (
    <>
      <BrowserExplainer />
      <BotTable />
      <ExampleFile />
      <ToolSection
        id="mistakes"
        eyebrow="Common mistakes"
        title="Four robots.txt mistakes we see most"
      >
        <CardList items={MISTAKES} />
      </ToolSection>
      <ToolSection id="how-it-works" eyebrow="How it works" title="Check, fix, check again">
        <CardList items={STEPS} numbered />
      </ToolSection>
      <KeepExploring
        links={[
          {
            href: '/tools/llms-txt-generator',
            title: 'llms.txt generator',
            description: 'Build an llms.txt that points AI tools to your most useful pages.',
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
