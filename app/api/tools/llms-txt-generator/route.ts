import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import {
  linksFromHtml,
  metaContent,
  pageTitle,
  pickPages,
  renderLlmsTxt,
  SECTION_ORDER,
  shortNote,
  shortTitle,
  siteName,
  sitePages,
  tidyLinks,
  titleFromPath,
  type LlmsLink,
  type LlmsSite,
} from '@/features/site/lib/llms-txt-builder'
import { fetchPublic, siteRoot } from '@/features/site/lib/server/public-fetch'
import { readSitemap } from '@/features/site/lib/server/read-sitemap'
import type { LlmsTxtResult } from '@/services/free-tools.service'

export const runtime = 'nodejs'
export const maxDuration = 30

const requestSchema = z.object({ url: z.string().trim().min(1).max(2000) })

const PAGE_FETCH_CONCURRENCY = 6

interface DescribeOptions {
  name: string
  /** The homepage description; a page that only repeats it gets no note. */
  siteNote: string | null
}

async function describe(url: string, { name, siteNote }: DescribeOptions): Promise<LlmsLink> {
  const res = await fetchPublic(url, { timeoutMs: 5000, maxBytes: 400_000 })
  const html = res.ok ? res.text : ''
  const title = shortTitle(metaContent(html, 'og:title') ?? pageTitle(html), name)
  const note = shortNote(metaContent(html, 'description') ?? metaContent(html, 'og:description'))
  return { url, title: title ?? titleFromPath(url), note: note === siteNote ? null : note }
}

async function describeAll(
  urls: string[],
  options: DescribeOptions,
): Promise<Map<string, LlmsLink>> {
  const out = new Map<string, LlmsLink>()
  for (let i = 0; i < urls.length; i += PAGE_FETCH_CONCURRENCY) {
    const batch = urls.slice(i, i + PAGE_FETCH_CONCURRENCY)
    const links = await Promise.all(batch.map(u => describe(u, options)))
    links.forEach(l => out.set(l.url, l))
  }
  return out
}

const bad = (error: string, status = 400): NextResponse => NextResponse.json({ error }, { status })

export async function POST(req: NextRequest): Promise<NextResponse> {
  const parsed = requestSchema.safeParse(await req.json().catch(() => null))
  const root = parsed.success ? siteRoot(parsed.data.url) : null
  if (!root) return bad('Enter a website like yourbrand.com.')

  const [home, robots] = await Promise.all([
    fetchPublic(root.toString()),
    fetchPublic(new URL('/robots.txt', root).toString(), { maxBytes: 300_000 }),
  ])
  if (!home.ok) return bad(`We couldn't open ${root.host}. Check the address and try again.`, 422)

  const name = siteName(home.text, root.host)
  const { pages: fromSitemap } = await readSitemap(root, robots.ok ? robots.text : '')
  const candidates = sitePages(fromSitemap.length ? fromSitemap : linksFromHtml(home.text), root)
  const picked = pickPages(candidates)
  const siteNote = shortNote(
    metaContent(home.text, 'description') ?? metaContent(home.text, 'og:description'),
  )
  const described = await describeAll([...picked.values()].flat(), { name, siteNote })

  const site: LlmsSite = {
    name,
    summary: siteNote,
    sections: tidyLinks(
      SECTION_ORDER.map(s => ({
        name: s,
        links: (picked.get(s) ?? []).flatMap(u => described.get(u) ?? []),
      })),
    ),
  }
  const body: LlmsTxtResult = {
    domain: root.host,
    content: renderLlmsTxt(site),
    pageCount: described.size,
    usedSitemap: fromSitemap.length > 0,
  }
  return NextResponse.json(body)
}
