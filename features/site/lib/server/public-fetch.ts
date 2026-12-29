import 'server-only'

import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

/**
 * Fetch a page from a public website for the free tools. Visitors choose the address,
 * so it refuses anything that resolves to a private, loopback or link-local address
 * (re-checked on every redirect), caps the time and the size it reads.
 */

const MAX_REDIRECTS = 4

function privateV4(ip: string): boolean {
  const [a = 0, b = 0] = ip.split('.').map(Number)
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  )
}

function privateV6(ip: string): boolean {
  const v = ip.toLowerCase()
  if (v === '::' || v === '::1') return true
  if (v.startsWith('::ffff:')) return privateV4(v.slice(7))
  return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v)
}

export function isPrivateAddress(ip: string): boolean {
  const kind = isIP(ip)
  if (kind === 4) return privateV4(ip)
  if (kind === 6) return privateV6(ip)
  return true
}

async function assertPublic(url: URL): Promise<void> {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Unsupported address.')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal'))
    throw new Error('That address is not a public website.')
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true })
  if (!addresses.length || addresses.some(a => isPrivateAddress(a.address)))
    throw new Error('That address is not a public website.')
}

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  const reader = res.body?.getReader()
  if (!reader) return ''
  const chunks: Uint8Array[] = []
  let size = 0
  while (size < maxBytes) {
    const { done, value } = await reader.read()
    if (done || !value) break
    chunks.push(value)
    size += value.byteLength
  }
  await reader.cancel().catch(() => {})
  return new TextDecoder().decode(Buffer.concat(chunks).subarray(0, maxBytes))
}

export interface PublicFetchResult {
  ok: boolean
  status: number
  text: string
  /** The address finally read, after redirects. */
  finalUrl: string
  contentType?: string
  /** The `X-Robots-Tag` header, which can keep a page out of search. */
  robotsTag?: string
  /** The site answered with a robot check instead of the page. We never try to pass it. */
  challenged?: boolean
}

export interface PublicFetchOptions {
  timeoutMs?: number
  maxBytes?: number
}

/** GET a public page. Never throws: a refused or failed fetch comes back as `ok: false`. */
export async function fetchPublic(
  raw: string,
  { timeoutMs = 6000, maxBytes = 1_500_000 }: PublicFetchOptions = {},
): Promise<PublicFetchResult> {
  const signal = AbortSignal.timeout(timeoutMs)
  let url = new URL(raw)
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      await assertPublic(url)
      const res = await fetch(url, {
        signal,
        redirect: 'manual',
        cache: 'no-store',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; SignalorBot/1.0; +https://signalor.ai)',
        },
      })
      const next = res.headers.get('location')
      if (res.status >= 300 && res.status < 400 && next) {
        url = new URL(next, url)
        continue
      }
      const text = res.ok ? await readCapped(res, maxBytes) : ''
      return {
        ok: res.ok,
        status: res.status,
        text,
        finalUrl: url.toString(),
        contentType: res.headers.get('content-type') ?? undefined,
        robotsTag: res.headers.get('x-robots-tag') ?? undefined,
        challenged: res.headers.get('cf-mitigated') === 'challenge',
      }
    }
  } catch {
    return { ok: false, status: 0, text: '', finalUrl: url.toString() }
  }
  return { ok: false, status: 0, text: '', finalUrl: url.toString() }
}

/** `example.com/page` or `https://example.com` → the site's root URL, or null. */
export function siteRoot(raw: string): URL | null {
  const value = raw.trim()
  if (!value) return null
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    if (!u.hostname.includes('.')) return null
    return new URL(`${u.protocol}//${u.host}`)
  } catch {
    return null
  }
}
