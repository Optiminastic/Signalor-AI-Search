import { NextResponse, type NextRequest } from 'next/server'

import { getSessionToken } from '@/features/admin/lib/session'

const BASE = (process.env.ADMIN_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')
const DATASETS = new Set([
  'users',
  'brands',
  'payments',
  'costs',
  'blocks',
  'ai-usage',
  'backlinks',
  'growth-leads',
  'enterprise-leads',
])
const PARAMS = new Set([
  'q',
  'plan',
  'status',
  'account_type',
  'flag',
  'sort',
  'order',
  'days',
  'months',
  'limit_key',
  'vendor',
  'link_type',
  'country',
  'niche',
  'follow',
  'rel',
  'domain_type',
  'service',
])

/** Relative, so it stays on whatever host the console is served from. */
function toLogin(query: string): Response {
  return new NextResponse(null, { status: 307, headers: { Location: `/login${query}` } })
}

/** CSV download. Runs on the server so the session token never reaches the browser. */
export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ dataset: string }> },
): Promise<Response> {
  const { dataset } = await ctx.params
  if (!DATASETS.has(dataset)) return new NextResponse('Unknown export', { status: 404 })
  const token = await getSessionToken()
  if (!token) return toLogin('')

  const url = new URL(`${BASE}/api/admin/export/${dataset}/`)
  req.nextUrl.searchParams.forEach((value, key) => {
    if (PARAMS.has(key) && value) url.searchParams.set(key, value.slice(0, 200))
  })
  const res = await fetch(url, {
    headers: { Authorization: `AdminToken ${token}` },
    cache: 'no-store',
  })
  if (res.status === 401) return toLogin('?expired=1')
  if (res.status === 429)
    return new NextResponse('Too many exports this hour. Try again later.', { status: 429 })
  if (!res.ok) return new NextResponse('Export failed.', { status: res.status })
  return new NextResponse(res.body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition':
        res.headers.get('Content-Disposition') ?? `attachment; filename="signalor-${dataset}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
