import { Download } from '@/features/site/components/icons'
import { CodePanel } from '@/features/site/components/tools/code-panel'
import { MAX_PAGES } from '@/features/site/lib/sitemap/crawl'
import { renderSitemapText, renderSitemapXml } from '@/features/site/lib/sitemap/render'
import type { SitemapResult, SkipReason } from '@/features/site/lib/sitemap/types'
import { cn } from '@/features/site/lib/utils'

import { AddressList } from './address-list'

const REASONS: Record<SkipReason, { title: string; note: string }> = {
  broken: { title: 'Broken pages', note: 'These links lead to an error. Fix or remove them.' },
  redirect: {
    title: 'Redirects',
    note: 'They send visitors elsewhere. We checked that page instead.',
  },
  noindex: { title: 'Marked "noindex"', note: 'The page asks search engines not to list it.' },
  duplicate: {
    title: 'Copies of another page',
    note: 'Their canonical tag names a different page.',
  },
  robots: {
    title: 'Blocked by robots.txt',
    note: 'Your robots.txt keeps crawlers out, so we did too.',
  },
  private: {
    title: 'Login, cart and search pages',
    note: 'These have no place in search results.',
  },
  unreachable: {
    title: 'Could not be checked',
    note: 'The page refused our reader or did not answer.',
  },
}

const REASON_ORDER = Object.keys(REASONS) as SkipReason[]

interface SaveFile {
  name: string
  type: string
  content: string
}

function save({ name, type, content }: SaveFile): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

const PRIMARY = 'bg-primary-strong h-11 rounded-md px-5 text-sm text-white hover:brightness-110'
const SECONDARY =
  'bg-card text-foreground ring-border hover:bg-muted/60 h-11 rounded-md px-4 text-sm ring-1'

interface SaveButtonProps {
  label: string
  file: SaveFile
  primary?: boolean
}

function SaveButton({ label, file, primary = false }: SaveButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={() => save(file)}
      className={cn(
        'inline-flex items-center gap-2 font-semibold shadow-sm transition',
        primary ? PRIMARY : SECONDARY,
      )}
    >
      <Download className="h-4 w-4" aria-hidden />
      {label}
    </button>
  )
}

function notices(data: SitemapResult): string[] {
  const out: string[] = []
  if (data.limited)
    out.push(
      `Your site has more pages than this free tool checks (up to ${MAX_PAGES} in the file), so this sitemap is not complete.`,
    )
  if (data.stoppedEarly)
    out.push(
      'The check ended before every page was opened, because you stopped it or the website stopped letting us in. This sitemap is not complete.',
    )
  if (data.noLinks)
    out.push(
      'We found no links in your pages. They may only appear through JavaScript, which this tool does not run, so pages may be missing.',
    )
  return out
}

function Findings({ data }: { data: SitemapResult }): React.JSX.Element {
  const groups = REASON_ORDER.map(reason => ({
    reason,
    urls: data.skipped.filter(s => s.reason === reason).map(s => s.url),
  })).filter(g => g.urls.length > 0)
  const missing = data.missing ?? []
  return (
    <div className="rounded-xl bg-white p-4 shadow-xs sm:p-5">
      <p className="text-primary-ink text-[11px] font-semibold tracking-[0.14em] uppercase">
        What we found
      </p>
      <div className="divide-border mt-1 divide-y">
        {missing.length > 0 && (
          <AddressList
            title="Missing from your current sitemap"
            note="These pages work but your live sitemap does not list them."
            urls={missing}
          />
        )}
        {groups.map(({ reason, urls }) => (
          <AddressList key={reason} {...REASONS[reason]} urls={urls} />
        ))}
        {!groups.length && !missing.length && (
          <p className="text-muted-foreground py-3 text-sm">No problems. Nothing was left out.</p>
        )}
      </div>
    </div>
  )
}

function Summary({ data }: { data: SitemapResult }): React.JSX.Element {
  const count = data.pages.length
  return (
    <div>
      <h2 className="text-foreground text-2xl font-semibold tracking-tight">
        {count} {count === 1 ? 'page is' : 'pages are'} in your sitemap
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {data.domain}
        {data.missing?.length === 0 && '. Your current sitemap already lists all of them.'}
        {!data.hadSitemap && '. We found no sitemap on your site today.'}
      </p>
    </div>
  )
}

export function SitemapResults({ data }: { data: SitemapResult }): React.JSX.Element {
  const xml = renderSitemapXml(data.pages)
  const text = renderSitemapText(data.pages)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Summary data={data} />
        <div className="flex flex-wrap gap-2">
          <SaveButton
            primary
            label="Download sitemap.xml"
            file={{ name: 'sitemap.xml', type: 'application/xml', content: xml }}
          />
          <SaveButton
            label="Text list"
            file={{ name: 'sitemap.txt', type: 'text/plain', content: text }}
          />
        </div>
      </div>
      {notices(data).map(notice => (
        <p
          key={notice}
          className="border-border text-foreground rounded-lg border bg-white px-4 py-3 text-[13px] leading-relaxed"
        >
          {notice}
        </p>
      ))}
      <div className="bg-muted/70 ring-border grid gap-2 rounded-2xl p-2 shadow-sm ring-1 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        <CodePanel filename="sitemap.xml" code={xml} />
        <Findings data={data} />
      </div>
    </div>
  )
}
