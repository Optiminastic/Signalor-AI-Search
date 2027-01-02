import { z } from 'zod'

import { apiGet, apiGetBlob, apiPost } from './client'

export const FIX_GROUPS = ['on_page', 'off_page', 'content'] as const
export type FixGroupKey = (typeof FIX_GROUPS)[number]

const fixSchema = z.object({
  id: z.number(),
  severity: z.enum(['critical', 'warning', 'notice']).catch('notice'),
  title: z.string(),
  why: z.string().default(''),
  /** What is wrong ("http4xx"), for the icon beside each page. */
  kind: z.string().default(''),
  /** Pages it was found on; `pages` holds up to 25 of them. */
  pages_total: z.number().default(0),
  pages: z.array(z.string()).default([]),
  steps: z.array(z.string()).default([]),
  /** What signalor.ai itself does about it, in one line. */
  signalor: z.string().default(''),
  /** The steps are part of a plan; the server left them out. */
  locked: z.boolean().default(false),
})
export type Fix = z.infer<typeof fixSchema>

const groupSchema = z.object({
  key: z.enum(FIX_GROUPS),
  count: z.number(),
  items: z.array(fixSchema).default([]),
})
export type FixGroup = z.infer<typeof groupSchema>

export const fixListSchema = z.object({
  /** False while the analysis is still writing its fixes. */
  ready: z.boolean().default(true),
  /** True when the account sees every step. */
  full: z.boolean(),
  /** Null when the site was not crawled. */
  problems: z
    .object({
      critical: z.number(),
      warning: z.number(),
      notice: z.number(),
      pages_checked: z.number(),
    })
    .nullable()
    .default(null),
  /** Cited sites the brand could get on; part of the off-page count. */
  sites_total: z.number().default(0),
  groups: z.array(groupSchema),
})
export type FixList = z.infer<typeof fixListSchema>

const SHEET_TIMEOUT_MS = 60_000
const WRITE_TIMEOUT_MS = 90_000

const rewritesSchema = z.object({ rewrites: z.record(z.string(), z.string()) })

function base(slug: string): string {
  return `/api/analyzer/runs/s/${encodeURIComponent(slug)}/fixes/`
}

/** Every open fix by group, with the pages it was found on. */
export async function getFixes(slug: string): Promise<FixList> {
  return fixListSchema.parse(await apiGet<unknown>(base(slug)))
}

/** A new title or search summary for each page of one fix (address -> text), written once. */
export async function writePageTexts(slug: string, recId: number): Promise<Record<string, string>> {
  const path = `${base(slug)}${recId}/rewrites/`
  const signal = AbortSignal.timeout(WRITE_TIMEOUT_MS)
  return rewritesSchema.parse(await apiPost<unknown>(path, {}, { signal })).rewrites
}

/** The same list as an Excel file. */
export function getFixSheet(slug: string): Promise<Blob> {
  return apiGetBlob(`${base(slug)}report/`, { signal: AbortSignal.timeout(SHEET_TIMEOUT_MS) })
}
