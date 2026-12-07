'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { api, ApiError, publicPost } from './api'
import { clearSessionToken, setSessionToken } from './session'
import { userHref } from './format'

export type FormState = { error: string | null; ok?: boolean }
export type LoginState = FormState & { identifier?: string }
export type InviteState = FormState & { link?: string; email?: string; emailed?: boolean }

type LoginResponse = { token: string; expires_in: number }

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const identifier = String(form.get('identifier') ?? '').trim()
  const password = String(form.get('password') ?? '')
  if (!identifier || !password) return { error: 'Enter your username or email and password.', identifier }
  try {
    const res = await publicPost<LoginResponse>('/auth/login/', { identifier, password })
    await setSessionToken(res.token, res.expires_in)
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) return { error: 'Too many attempts. Wait a minute and try again.', identifier }
    if (err instanceof ApiError && err.status === 401) return { error: 'Wrong username or password, or the account is not staff.', identifier }
    return { error: 'Could not reach the Signalor backend.', identifier }
  }
  redirect('/')
}

export async function logoutAction(): Promise<void> {
  await clearSessionToken()
  redirect('/login')
}

export async function setOverrideAction(email: string, _prev: FormState, form: FormData): Promise<FormState> {
  const expires = String(form.get('expires_at') ?? '').trim()
  const body = {
    limit_key: String(form.get('limit_key') ?? ''),
    value: Number(form.get('value')),
    reason: String(form.get('reason') ?? '').trim(),
    // A date input gives YYYY-MM-DD; expire at the end of that day (UTC).
    expires_at: expires ? `${expires}T23:59:59Z` : null,
  }
  if (Number.isNaN(body.value)) return { error: 'Enter a number.' }
  try {
    await api(`/users/${encodeURIComponent(email)}/overrides/`, { method: 'POST', body })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not save the override.' }
  }
  revalidatePath(userHref(email))
  return { error: null, ok: true }
}

export async function removeOverrideAction(email: string, limitKey: string): Promise<void> {
  await api(`/users/${encodeURIComponent(email)}/overrides/${encodeURIComponent(limitKey)}/`, { method: 'DELETE' })
  revalidatePath(userHref(email))
}

async function post(path: string, body: unknown, fallback: string): Promise<FormState> {
  try {
    await api(path, { method: 'POST', body })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : fallback }
  }
  return { error: null, ok: true }
}

export async function stopRunAction(slug: string, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/runs/${encodeURIComponent(slug)}/stop/`, { reason: String(form.get('reason') ?? '').trim() }, 'Could not stop the analysis.')
  if (result.ok) revalidatePath('/health')
  return result
}

export async function killSwitchAction(slug: string, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/growth/${encodeURIComponent(slug)}/kill-switch/`, { reason: String(form.get('reason') ?? '').trim() }, 'Could not turn on the kill switch.')
  if (result.ok) revalidatePath('/growth')
  return result
}

export async function acknowledgeAlertAction(id: number): Promise<void> {
  await api(`/alerts/${id}/acknowledge/`, { method: 'POST', body: {} })
  revalidatePath('/alerts')
}

export async function runAlertChecksAction(): Promise<void> {
  await api('/alerts/check/', { method: 'POST', body: {} })
  revalidatePath('/alerts', 'layout')
}

export async function retryRunAction(slug: string, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/runs/${encodeURIComponent(slug)}/retry/`, { reason: String(form.get('reason') ?? '').trim() }, 'Could not retry the analysis.')
  if (result.ok) revalidatePath('/health')
  return result
}

export async function releaseKillSwitchAction(slug: string, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/growth/${encodeURIComponent(slug)}/kill-switch/release/`, { reason: String(form.get('reason') ?? '').trim() }, 'Could not turn off the kill switch.')
  if (result.ok) revalidatePath('/growth')
  return result
}

export async function recordPayoutAction(code: string, currency: string, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(
    `/partners/${encodeURIComponent(code)}/payouts/`,
    { currency, reference: String(form.get('reference') ?? '').trim(), reason: String(form.get('reason') ?? '').trim() },
    'Could not record the payout.',
  )
  if (result.ok) revalidatePath('/referrals')
  return result
}

export async function addNoteAction(email: string, replaces: number | null, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/users/${encodeURIComponent(email)}/notes/`, { body: String(form.get('body') ?? ''), replaces }, 'Could not save the note.')
  if (result.ok) revalidatePath(userHref(email))
  return result
}

// ── Team & access ──

type InviteResponse = { email: string; link: string; emailed: boolean }

export async function inviteAction(_prev: InviteState, form: FormData): Promise<InviteState> {
  const email = String(form.get('email') ?? '').trim()
  const role = String(form.get('role') ?? 'staff')
  if (!email) return { error: 'Enter an email address.' }
  try {
    const res = await api<InviteResponse>('/team/invites/', { method: 'POST', body: { email, role } })
    revalidatePath('/team')
    return { error: null, ok: true, link: res.link, email: res.email, emailed: res.emailed }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not create the invite.' }
  }
}

export async function revokeInviteAction(id: number, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/team/invites/${id}/revoke/`, { reason: String(form.get('reason') ?? '').trim() }, 'Could not cancel the invite.')
  if (result.ok) revalidatePath('/team')
  return result
}

export async function removeMemberAction(id: number, _prev: FormState, form: FormData): Promise<FormState> {
  const result = await post(`/team/members/${id}/remove/`, { reason: String(form.get('reason') ?? '').trim() }, 'Could not remove access.')
  if (result.ok) revalidatePath('/team')
  return result
}

export type AcceptState = FormState & { username?: string; name?: string }

export async function acceptInviteAction(token: string, _prev: AcceptState, form: FormData): Promise<AcceptState> {
  const password = String(form.get('password') ?? '')
  const username = String(form.get('username') ?? '').trim()
  const name = String(form.get('name') ?? '').trim()
  const keep = { username, name }
  if (password !== String(form.get('confirm') ?? '')) return { error: 'The two passwords don’t match.', ...keep }
  try {
    const res = await publicPost<LoginResponse>('/auth/invite/accept/', { token, username, name, password })
    await setSessionToken(res.token, res.expires_in)
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) return { error: 'Too many attempts. Wait a minute and try again.', ...keep }
    return { error: err instanceof ApiError ? err.message : 'Could not reach the Signalor backend.', ...keep }
  }
  redirect('/')
}

export type RefreshState = FormState & { message?: string }

export async function refreshBacklinkMetricsAction(vendor: string): Promise<RefreshState> {
  try {
    const res = await api<{ pending: number; will_check: number }>('/backlinks/metrics/refresh/', { method: 'POST', body: { vendor } })
    revalidatePath(`/backlinks/${encodeURIComponent(vendor)}`)
    return {
      error: null,
      ok: true,
      message: res.will_check
        ? `Checking ${res.will_check.toLocaleString('en-US')} domains with DataForSEO. Reload in a minute to see the numbers.`
        : 'Every domain already has data from the last 7 days.',
    }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not start the DataForSEO check.' }
  }
}

export type DomainFormState = FormState & { added?: string }

const OPTIONAL_INTS = ['domain_authority', 'domain_rank', 'monthly_traffic'] as const

/** One domain's fields from a form; ``prefix`` picks a row in the vendor form. */
function domainPayload(form: FormData, prefix = ''): Record<string, unknown> {
  const get = (k: string): string => String(form.get(`${prefix}${k}`) ?? '').trim()
  const body: Record<string, unknown> = {
    domain: get('domain'),
    link_type: get('link_type') || 'guest_post',
    wholesale: get('wholesale'),
    retail: get('retail'),
    currency: get('currency') || 'USD',
    lead_time_days: get('lead_time_days') || '7',
    do_follow: form.get(`${prefix}do_follow`) === 'on',
    niche_tags: get('niche_tags').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
  }
  for (const k of OPTIONAL_INTS) if (get(k)) body[k] = get(k)
  for (const k of ['sku', 'country', 'title']) if (get(k)) body[k] = get(k)
  return body
}

export async function createBacklinkVendorAction(_prev: FormState, form: FormData): Promise<FormState> {
  const rows = String(form.get('rows') ?? '').split(',').filter(Boolean)
  const domains = rows.map((r) => domainPayload(form, `d${r}_`)).filter((d) => d.domain)
  let slug = ''
  try {
    const res = await api<{ slug: string }>('/backlinks/vendors/', {
      method: 'POST',
      body: {
        display_name: String(form.get('display_name') ?? '').trim(),
        homepage_url: String(form.get('homepage_url') ?? '').trim(),
        notes: String(form.get('notes') ?? '').trim(),
        domains,
      },
    })
    slug = res.slug
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not add the vendor.' }
  }
  revalidatePath('/backlinks')
  redirect(`/backlinks/${encodeURIComponent(slug)}`)
}

export async function addBacklinkDomainAction(vendor: string, _prev: DomainFormState, form: FormData): Promise<DomainFormState> {
  try {
    const res = await api<{ domain: string }>(`/backlinks/vendors/${encodeURIComponent(vendor)}/domains/`, { method: 'POST', body: domainPayload(form) })
    revalidatePath(`/backlinks/${encodeURIComponent(vendor)}`)
    return { error: null, ok: true, added: res.domain }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not add the domain.' }
  }
}
