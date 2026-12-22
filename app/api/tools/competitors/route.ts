import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

import { deriveBrand, summarizeCompetitors } from '@/features/site/lib/competitor-suggestions'

export const runtime = 'nodejs'

const requestSchema = z.object({
  url: z.string().trim().min(1, 'A domain or brand is required.'),
})

type DDGListSuggestion = [string, string[]]
type DDGSuggestion = { phrase?: string }

function parseDuck(data: unknown): string[] {
  if (!Array.isArray(data)) return []
  if (
    data.length > 0 &&
    typeof data[0] === 'object' &&
    data[0] !== null &&
    'phrase' in (data[0] as Record<string, unknown>)
  ) {
    return (data as DDGSuggestion[]).map(d => d.phrase ?? '').filter(Boolean)
  }
  if (typeof data[0] === 'string' && Array.isArray(data[1])) {
    return (data as DDGListSuggestion)[1].map(s => String(s).trim()).filter(Boolean)
  }
  return []
}

async function fetchDuck(query: string, timeoutMs = 5000): Promise<string[]> {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const res = await fetch(`https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}&type=list`, {
      signal: ctl.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; SignalorBot/1.0)',
      },
      cache: 'no-store',
    })
    if (!res.ok) return []
    return parseDuck(await res.json())
  } catch {
    return []
  } finally {
    clearTimeout(t)
  }
}

export async function POST(req: NextRequest) {
  try {
    const parsed = requestSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request.' },
        { status: 400 },
      )
    }
    const brand = deriveBrand(parsed.data.url)
    if (!brand) {
      return NextResponse.json(
        { error: "Couldn't derive a brand from that input." },
        { status: 400 },
      )
    }

    const seeds = [
      `${brand} vs`,
      `${brand} alternatives`,
      `${brand} competitors`,
      `${brand} or`,
      `best alternatives to ${brand}`,
      `${brand} compared to`,
    ]
    const results = await Promise.all(seeds.map(q => fetchDuck(q)))
    const summary = summarizeCompetitors(results.flat(), brand)

    return NextResponse.json({
      ...summary,
      note:
        summary.rivals.length === 0
          ? 'No comparison searches name a rival yet. This often means the brand is young or in a niche category.'
          : undefined,
    })
  } catch {
    return NextResponse.json({ error: 'Analysis failed. Try another domain.' }, { status: 500 })
  }
}
