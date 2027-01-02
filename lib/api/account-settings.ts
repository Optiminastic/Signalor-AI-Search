import { z } from 'zod'

import { apiGet, apiPatch } from './client'

const usageDetailSchema = z.object({
  window_days: z.number(),
  start: z.string(),
  end: z.string(),
  brands: z.array(
    z.object({ id: z.number(), name: z.string(), slug: z.string(), domain: z.string() }),
  ),
  /** AI answers collected per day and brand; days without answers are absent. */
  daily: z.array(z.object({ date: z.string(), brand_id: z.number(), answers: z.number() })),
  runs: z.array(
    z.object({
      slug: z.string(),
      created_at: z.string(),
      status: z.string(),
      brand_id: z.number().nullable(),
      brand_name: z.string(),
      answers: z.number(),
    }),
  ),
})

const accountBrandSchema = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  domain: z.string(),
  /** The Overview's AI visibility for the last 30 days; null before the first answers. */
  visibility: z.number().nullable(),
  visibility_change: z.number().nullable(),
  visibility_trend: z.array(z.object({ date: z.string(), value: z.number() })),
  prompts: z.number(),
  analyses: z.number(),
  /** 0 = no limit. */
  analyses_limit: z.number(),
  autofixes: z.number(),
  autofixes_limit: z.number(),
  last_analysis_at: z.string().nullable(),
  next_analysis_at: z.string().nullable(),
  frequency: z.string(),
  apps: z.array(z.object({ provider: z.string(), label: z.string(), connected_at: z.string() })),
  /** '' before a profile exists, else pending / approved / rejected. */
  profile_status: z.string(),
})

const emailChoiceSchema = z.object({
  kind: z.enum(['weekly_report', 'analysis_finished']),
  enabled: z.boolean(),
  last_sent_at: z.string().nullable(),
})

/** AI work in tokens, per day and job. Not the wallet credits, which buy backlinks. */
const aiUsageSchema = z.object({
  window_days: z.number(),
  start: z.string(),
  end: z.string(),
  /** The day counting began, when that is inside the window; earlier days are unknown. */
  counted_since: z.string().nullable(),
  groups: z.array(z.object({ key: z.string(), label: z.string() })),
  jobs: z.array(
    z.object({
      date: z.string(),
      group: z.string(),
      label: z.string(),
      times: z.number(),
      tokens_in: z.number(),
      tokens_out: z.number(),
    }),
  ),
})

export type AiUsage = z.infer<typeof aiUsageSchema>
export type AiUsageJob = AiUsage['jobs'][number]
export type UsageDetail = z.infer<typeof usageDetailSchema>
export type UsageRun = UsageDetail['runs'][number]
export type AccountBrand = z.infer<typeof accountBrandSchema>
export type EmailChoice = z.infer<typeof emailChoiceSchema>
export type EmailKind = EmailChoice['kind']

const emailsSchema = z.object({ emails: z.array(emailChoiceSchema) })

/** GET /api/payments/usage/detail/ — the analyses and answers behind the usage totals. */
export async function getUsageDetail(): Promise<UsageDetail> {
  return usageDetailSchema.parse(await apiGet<unknown>('/api/payments/usage/detail/'))
}

/** GET /api/payments/usage/ai/: the account's AI tokens by day and job. */
export async function getAiUsage(): Promise<AiUsage> {
  return aiUsageSchema.parse(await apiGet<unknown>('/api/payments/usage/ai/'))
}

/** GET /api/account/brands/ — every owned brand with its result, usage and setup. */
export async function getAccountBrands(): Promise<AccountBrand[]> {
  const data = await apiGet<unknown>('/api/account/brands/')
  return z.object({ brands: z.array(accountBrandSchema) }).parse(data).brands
}

/** GET /api/account/emails/ — which report emails are on. */
export async function getEmailChoices(): Promise<EmailChoice[]> {
  return emailsSchema.parse(await apiGet<unknown>('/api/account/emails/')).emails
}

/** PATCH /api/account/emails/ — turn one report email on or off. */
export async function setEmailChoice(kind: EmailKind, enabled: boolean): Promise<EmailChoice[]> {
  const data = await apiPatch<unknown>('/api/account/emails/', { [kind]: enabled })
  return emailsSchema.parse(data).emails
}
