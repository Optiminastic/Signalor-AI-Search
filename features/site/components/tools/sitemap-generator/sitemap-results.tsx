import Link from 'next/link'

import { Download } from '@/features/site/components/icons'
import { CodePanel } from '@/features/site/components/tools/code-panel'
import { MAX_PAGES } from '@/features/site/lib/sitemap/crawl'
import { renderSitemapText, renderSitemapXml } from '@/features/site/lib/sitemap/render'
import type { SitemapResult, SkipReason } from '@/features/site/lib/sitemap/types'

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

function SaveButton({ label, file }: { label: string; file: SaveFile }): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={() => save(file)}
      aria-label={`Download ${file.name}`}
      className="bg-card text-foreground ring-border hover:bg-muted/60 inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold shadow-sm ring-1 shadow-black/5 transition-colors"
    >
      <Download className="h-3.5 w-3.5" aria-hidden />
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

function Findings({ data }: { data: SitemapResult }): React.JSX.Element | null {
  const groups = REASON_ORDER.map(reason => ({
    reason,
    urls: data.skipped.filter(s => s.reason === reason).map(s => s.url),
  })).filter(g => g.urls.length > 0)
  const missing = data.missing ?? []
  if (!groups.length && !missing.length) return null
  return (
    <div className="ring-border divide-border divide-y rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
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
    </div>
  )
}

export function SitemapResults({ data }: { data: SitemapResult }): React.JSX.Element {
  const xml = renderSitemapXml(data.pages)
  const count = data.pages.length
  return (
    <div className="mt-5 space-y-3">
      <p className="text-muted-foreground text-sm">
        <span className="text-foreground font-semibold tabular-nums">{count}</span>{' '}
        {count === 1 ? 'page' : 'pages'} on {data.domain} {count === 1 ? 'is' : 'are'} in your
        sitemap.
        {data.missing?.length === 0 && ' Your current sitemap already lists all of them.'}
        {!data.hadSitemap && ' We found no sitemap on your site today.'}
      </p>
      {notices(data).map(text => (
        <p
          key={text}
          className="border-border bg-muted/50 text-foreground rounded-lg border px-4 py-3 text-[13px] leading-relaxed"
        >
          {text}
        </p>
      ))}
      <CodePanel
        filename="sitemap.xml"
        code={xml}
        actions={
          <>
            <SaveButton
              label="XML"
              file={{ name: 'sitemap.xml', type: 'application/xml', content: xml }}
            />
            <SaveButton
              label="Text"
              file={{
                name: 'sitemap.txt',
                type: 'text/plain',
                content: renderSitemapText(data.pages),
              }}
            />
          </>
        }
      />
      <Findings data={data} />
      <p className="text-muted-foreground text-[13px] leading-relaxed">
        Want the fix for each problem?{' '}
        <Link href="/features/sitemap-audit" className="text-primary-ink font-semibold">
          See the Sitemap Audit
        </Link>
      </p>
    </div>
  )
}
