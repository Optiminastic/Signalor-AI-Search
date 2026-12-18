'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { api, ApiError, apiUpload, publicPost } from './api'
import { clearSessionToken, setSessionToken } from './session'
import { userHref } from './format'

// The console is served at the root of admin.signalor.ai, but its pages live under
// app/admin-console (middleware rewrites the host's paths there), so a refresh must
// name that internal route. Redirects keep the visible paths.
function revalidateConsole(path: string, type?: 'layout' | 'page'): void {
  revalidatePath(`/admin-console${path}`, type)
}

export type FormState = { error: string | null; ok?: boolean }
export type LoginState = FormState & { identifier?: string }
export type EmailLinkState = FormState & { sentTo?: string }
export type InviteState = FormState & { link?: string; email?: string; emailed?: boolean }

type LoginResponse = { token: string; expires_in: number }

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const identifier = String(form.get('identifier') ?? '').trim()
  const password = String(form.get('password') ?? '')
  if (!identifier || !password)
    return { error: 'Enter your username or email and password.', identifier }
  try {
    const res = await publicPost<LoginResponse>('/auth/login/', { identifier, password })
    await setSessionToken(res.token, res.expires_in)
  } catch (err) {
    if (err instanceof ApiError && err.status === 429)
      return { error: 'Too many attempts. Wait a minute and try again.', identifier }
    if (err instanceof ApiError && err.status === 401)
      return { error: 'Wrong username or password, or the account is not staff.', identifier }
    return { error: 'Could not reach the Signalor backend.', identifier }
  }
  redirect('/')
}

/** Sign in with a Google token from Google's button; only active staff get in. */
export async function googleLoginAction(credential: string): Promise<FormState> {
  if (!credential) return { error: 'Google sign-in did not finish. Try again.' }
  try {
    const res = await publicPost<LoginResponse>('/auth/google/', { credential })
    await setSessionToken(res.token, res.expires_in)
  } catch (err) {
    if (err instanceof ApiError && err.status === 429)
      return { error: 'Too many attempts. Wait a minute and try again.' }
    if (err instanceof ApiError && err.status === 401)
      return {
        error:
          'That Google account is not on the staff team. Use the email your invite was sent to.',
      }
    if (err instanceof ApiError && err.status === 503)
      return { error: 'Google sign-in is not available right now. Use your password.' }
    return { error: 'Could not reach the Signalor backend.' }
  }
  redirect('/')
}

/** "Continue with email": ask for a sign-in link. The answer is the same for any email. */
export async function requestEmailLinkAction(
  _prev: EmailLinkState,
  form: FormData,
): Promise<EmailLinkState> {
  const email = String(form.get('email') ?? '').trim()
  if (!email) return { error: 'Enter your work email.' }
  try {
    await publicPost('/auth/email-link/', { email })
  } catch (err) {
    if (err instanceof ApiError && err.status === 429)
      return { error: 'Too many attempts. Wait a minute and try again.' }
    if (err instanceof ApiError && err.status === 400) return { error: 'Enter a valid email.' }
    return { error: 'Could not reach the Signalor backend.' }
  }
  return { error: null, sentTo: email }
}

/** Finish signing in from an emailed link (the page's Continue button). */
export async function redeemEmailLinkAction(_prev: FormState, form: FormData): Promise<FormState> {
  const token = String(form.get('token') ?? '')
  if (!token) return { error: 'This sign-in link is incomplete. Ask for a new one.' }
  try {
    const res = await publicPost<LoginResponse>('/auth/email-link/redeem/', { token })
    await setSessionToken(res.token, res.expires_in)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401)
      return { error: 'This sign-in link has expired or was already used. Ask for a new one.' }
    if (err instanceof ApiError && err.status === 429)
      return { error: 'Too many attempts. Wait a minute and try again.' }
    return { error: 'Could not reach the Signalor backend.' }
  }
  redirect('/')
}

export async function logoutAction(): Promise<void> {
  await clearSessionToken()
  redirect('/login')
}

export async function setOverrideAction(
  email: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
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
  revalidateConsole(userHref(email))
  return { error: null, ok: true }
}

export async function adjustCreditsAction(
  email: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const delta = Number(form.get('delta'))
  const reason = String(form.get('reason') ?? '').trim()
  if (!Number.isInteger(delta) || delta === 0)
    return { error: 'Enter a whole number other than 0.' }
  try {
    await api(`/users/${encodeURIComponent(email)}/credits/`, {
      method: 'POST',
      body: { delta, reason },
    })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not change the credits.' }
  }
  revalidateConsole(userHref(email))
  return { error: null, ok: true }
}

export async function removeOverrideAction(email: string, limitKey: string): Promise<void> {
  await api(`/users/${encodeURIComponent(email)}/overrides/${encodeURIComponent(limitKey)}/`, {
    method: 'DELETE',
  })
  revalidateConsole(userHref(email))
}

async function post(path: string, body: unknown, fallback: string): Promise<FormState> {
  try {
    await api(path, { method: 'POST', body })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : fallback }
  }
  return { error: null, ok: true }
}

export async function stopRunAction(
  slug: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/runs/${encodeURIComponent(slug)}/stop/`,
    { reason: String(form.get('reason') ?? '').trim() },
    'Could not stop the analysis.',
  )
  if (result.ok) revalidateConsole('/health')
  return result
}

export async function killSwitchAction(
  slug: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/growth/${encodeURIComponent(slug)}/kill-switch/`,
    { reason: String(form.get('reason') ?? '').trim() },
    'Could not turn on the kill switch.',
  )
  if (result.ok) revalidateConsole('/growth')
  return result
}

export async function acknowledgeAlertAction(id: number): Promise<void> {
  await api(`/alerts/${id}/acknowledge/`, { method: 'POST', body: {} })
  revalidateConsole('/alerts')
}

export async function setLeadStatusAction(
  kind: 'growth' | 'enterprise',
  id: number,
  status: string,
): Promise<void> {
  await api(`/leads/${kind}/${id}/status/`, { method: 'POST', body: { status } })
  revalidateConsole('/leads', 'layout')
}

export async function runAlertChecksAction(): Promise<void> {
  await api('/alerts/check/', { method: 'POST', body: {} })
  revalidateConsole('/alerts', 'layout')
}

export async function retryRunAction(
  slug: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/runs/${encodeURIComponent(slug)}/retry/`,
    { reason: String(form.get('reason') ?? '').trim() },
    'Could not retry the analysis.',
  )
  if (result.ok) revalidateConsole('/health')
  return result
}

export async function releaseKillSwitchAction(
  slug: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/growth/${encodeURIComponent(slug)}/kill-switch/release/`,
    { reason: String(form.get('reason') ?? '').trim() },
    'Could not turn off the kill switch.',
  )
  if (result.ok) revalidateConsole('/growth')
  return result
}

export async function recordPayoutAction(
  code: string,
  currency: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/partners/${encodeURIComponent(code)}/payouts/`,
    {
      currency,
      reference: String(form.get('reference') ?? '').trim(),
      reason: String(form.get('reason') ?? '').trim(),
    },
    'Could not record the payout.',
  )
  if (result.ok) revalidateConsole('/referrals')
  return result
}

export async function addNoteAction(
  email: string,
  replaces: number | null,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/users/${encodeURIComponent(email)}/notes/`,
    { body: String(form.get('body') ?? ''), replaces },
    'Could not save the note.',
  )
  if (result.ok) revalidateConsole(userHref(email))
  return result
}

// ── Team & access ──

type InviteResponse = { email: string; link: string; emailed: boolean }

export async function inviteAction(_prev: InviteState, form: FormData): Promise<InviteState> {
  const email = String(form.get('email') ?? '').trim()
  const role = String(form.get('role') ?? 'staff')
  if (!email) return { error: 'Enter an email address.' }
  try {
    const res = await api<InviteResponse>('/team/invites/', {
      method: 'POST',
      body: { email, role },
    })
    revalidateConsole('/team')
    return { error: null, ok: true, link: res.link, email: res.email, emailed: res.emailed }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not create the invite.' }
  }
}

export async function revokeInviteAction(
  id: number,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/team/invites/${id}/revoke/`,
    { reason: String(form.get('reason') ?? '').trim() },
    'Could not cancel the invite.',
  )
  if (result.ok) revalidateConsole('/team')
  return result
}

export async function removeMemberAction(
  id: number,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const result = await post(
    `/team/members/${id}/remove/`,
    { reason: String(form.get('reason') ?? '').trim() },
    'Could not remove access.',
  )
  if (result.ok) revalidateConsole('/team')
  return result
}

export type AcceptState = FormState & { username?: string; name?: string }

export async function acceptInviteAction(
  token: string,
  _prev: AcceptState,
  form: FormData,
): Promise<AcceptState> {
  const password = String(form.get('password') ?? '')
  const username = String(form.get('username') ?? '').trim()
  const name = String(form.get('name') ?? '').trim()
  const keep = { username, name }
  if (password !== String(form.get('confirm') ?? ''))
    return { error: 'The two passwords don’t match.', ...keep }
  try {
    const res = await publicPost<LoginResponse>('/auth/invite/accept/', {
      token,
      username,
      name,
      password,
    })
    await setSessionToken(res.token, res.expires_in)
  } catch (err) {
    if (err instanceof ApiError && err.status === 429)
      return { error: 'Too many attempts. Wait a minute and try again.', ...keep }
    return {
      error: err instanceof ApiError ? err.message : 'Could not reach the Signalor backend.',
      ...keep,
    }
  }
  redirect('/')
}

export type RefreshState = FormState & { message?: string }

export async function refreshBacklinkMetricsAction(vendor: string): Promise<RefreshState> {
  try {
    const res = await api<{ pending: number; will_check: number }>('/backlinks/metrics/refresh/', {
      method: 'POST',
      body: { vendor },
    })
    revalidateConsole(`/backlinks/${encodeURIComponent(vendor)}`)
    return {
      error: null,
      ok: true,
      message: res.will_check
        ? `Checking ${res.will_check.toLocaleString('en-US')} domains with DataForSEO. Reload in a minute to see the numbers.`
        : 'Every domain already has data from the last 7 days.',
    }
  } catch (err) {
    return {
      error: err instanceof ApiError ? err.message : 'Could not start the DataForSEO check.',
    }
  }
}

export type DomainFormState = FormState & { added?: string }

const OPTIONAL_FIELDS = ['lead_time_days', 'sku', 'country', 'title'] as const

/** One domain's fields from a form; ``prefix`` picks a row in the vendor form. */
function domainPayload(form: FormData, prefix = ''): Record<string, unknown> {
  const get = (k: string): string => String(form.get(`${prefix}${k}`) ?? '').trim()
  const body: Record<string, unknown> = {
    domain: get('domain'),
    link_rel: get('link_rel'),
    domain_type: get('domain_type'),
    domain_authority: get('domain_authority'),
    domain_rank: get('domain_rank'),
    spam_score: get('spam_score'),
    monthly_traffic: get('monthly_traffic'),
    wholesale: get('wholesale'),
    currency: get('currency') || 'USD',
    niche_tags: get('niche_tags')
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean),
  }
  // Blank optional fields are left out: the server applies its defaults (7 delivery days, unpriced).
  for (const k of OPTIONAL_FIELDS) if (get(k)) body[k] = get(k)
  return body
}

export async function createBacklinkVendorAction(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const rows = String(form.get('rows') ?? '')
    .split(',')
    .filter(Boolean)
  const domains: unknown[] = rows.map(r => domainPayload(form, `d${r}_`)).filter(d => d.domain)
  try {
    const imported: unknown = JSON.parse(String(form.get('imported') || '[]'))
    if (Array.isArray(imported)) domains.push(...imported)
  } catch {
    return { error: 'The imported domains could not be read. Import the file again.' }
  }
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
  revalidateConsole('/backlinks')
  redirect(`/backlinks/${encodeURIComponent(slug)}`)
}

export async function addBacklinkDomainAction(
  vendor: string,
  _prev: DomainFormState,
  form: FormData,
): Promise<DomainFormState> {
  try {
    const res = await api<{ domain: string }>(
      `/backlinks/vendors/${encodeURIComponent(vendor)}/domains/`,
      { method: 'POST', body: domainPayload(form) },
    )
    revalidateConsole(`/backlinks/${encodeURIComponent(vendor)}`)
    return { error: null, ok: true, added: res.domain }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not add the domain.' }
  }
}

export async function updateBacklinkDomainAction(
  vendor: string,
  id: number,
  _prev: DomainFormState,
  form: FormData,
): Promise<DomainFormState> {
  try {
    const res = await api<{ domain: string }>(
      `/backlinks/vendors/${encodeURIComponent(vendor)}/domains/${id}/`,
      { method: 'PUT', body: domainPayload(form, `e${id}_`) },
    )
    revalidateConsole(`/backlinks/${encodeURIComponent(vendor)}`)
    return { error: null, ok: true, added: res.domain }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not save the domain.' }
  }
}

export type ImportRow = {
  domain: string
  link_type: string
  link_rel: string
  domain_type: string
  domain_authority: number
  domain_rank: number
  spam_score?: number | null
  monthly_traffic?: number | null
  do_follow: boolean
  wholesale: string
  retail: string | null
  currency: string
  lead_time_days: number
  sku?: string
  title?: string
}
export type ImportPreview = {
  rows: ImportRow[]
  errors: { row: number; domain: string; message: string }[]
  error_count: number
  skipped: number
}
export type ImportPreviewState = { error: string | null; preview?: ImportPreview }

/** Reads a vendor price list on the backend and returns the checked rows. Saves nothing. */
export async function previewBacklinkImportAction(form: FormData): Promise<ImportPreviewState> {
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose an .xlsx or .csv file.' }
  try {
    return {
      error: null,
      preview: await apiUpload<ImportPreview>('/backlinks/domains/import-preview/', form),
    }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not read the file.' }
  }
}

export type BulkAddState = {
  error: string | null
  added?: number
  skipped?: string[]
  skippedCount?: number
}

export async function bulkAddBacklinkDomainsAction(
  vendor: string,
  rows: ImportRow[],
): Promise<BulkAddState> {
  try {
    const res = await api<{ added: number; skipped: string[]; skipped_count: number }>(
      `/backlinks/vendors/${encodeURIComponent(vendor)}/domains/bulk/`,
      { method: 'POST', body: { domains: rows } },
    )
    revalidateConsole(`/backlinks/${encodeURIComponent(vendor)}`)
    return { error: null, added: res.added, skipped: res.skipped, skippedCount: res.skipped_count }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not import the domains.' }
  }
}

// ── Vendor work requests ──

export type ShareState = FormState & { link?: string; emailed?: boolean | null; id?: number }
type ShareResponse = { id: number; link: string; emailed: boolean | null }

function vendorPath(slug: string): string {
  return `/backlinks/vendors/${encodeURIComponent(slug)}`
}

function revalidateVendor(slug: string): void {
  revalidateConsole(`/backlinks/${encodeURIComponent(slug)}`, 'layout')
}

export async function createVendorRequestAction(
  slug: string,
  _prev: ShareState,
  form: FormData,
): Promise<ShareState> {
  const orderIds = form.getAll('order').map(Number).filter(Boolean)
  if (!orderIds.length) return { error: 'Pick at least one order.' }
  try {
    const res = await api<ShareResponse>(`${vendorPath(slug)}/requests/`, {
      method: 'POST',
      body: {
        order_ids: orderIds,
        message: String(form.get('message') ?? '').trim(),
        due_on: String(form.get('due_on') ?? '') || null,
        contact_email: String(form.get('contact_email') ?? '').trim(),
        send_email: form.get('send_email') === 'on',
      },
    })
    revalidateVendor(slug)
    return { error: null, ok: true, ...res }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not create the request.' }
  }
}

export async function newVendorLinkAction(
  slug: string,
  id: number,
  sendEmail: boolean,
): Promise<ShareState> {
  try {
    const res = await api<ShareResponse>(`${vendorPath(slug)}/requests/${id}/new-link/`, {
      method: 'POST',
      body: { send_email: sendEmail },
    })
    revalidateVendor(slug)
    return { error: null, ok: true, ...res }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not make a new link.' }
  }
}

export async function cancelVendorRequestAction(slug: string, id: number): Promise<FormState> {
  const result = await post(`${vendorPath(slug)}/requests/${id}/cancel/`, {}, 'Could not cancel.')
  if (result.ok) revalidateVendor(slug)
  return result
}

export async function reviewVendorItemAction(
  slug: string,
  id: number,
  itemId: number,
  decision: 'approve' | 'send_back',
  note: string,
): Promise<FormState> {
  const result = await post(
    `${vendorPath(slug)}/requests/${id}/items/${itemId}/review/`,
    { decision, note },
    'Could not save the review.',
  )
  if (result.ok) revalidateVendor(slug)
  return result
}

export async function setVendorContactAction(
  slug: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  try {
    await api(`${vendorPath(slug)}/contact/`, {
      method: 'PUT',
      body: { email: String(form.get('email') ?? '').trim() },
    })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not save the email.' }
  }
  revalidateVendor(slug)
  return { error: null, ok: true }
}

/** The full phone number. The backend audit-logs every reveal. */
export async function revealPhoneAction(email: string): Promise<string> {
  const res = await api<{ phone_number: string }>(`/users/${encodeURIComponent(email)}/phone/`, {
    method: 'POST',
    body: {},
  })
  return res.phone_number
}

/** Show or hide a vendor's domains to customers. Any vendor can be on: staff send every order. */
export async function setVendorEnabledAction(
  slug: string,
  enabled: boolean,
  _prev: FormState,
  _form: FormData,
): Promise<FormState> {
  try {
    await api(`${vendorPath(slug)}/enabled/`, { method: 'PUT', body: { enabled } })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not switch the vendor.' }
  }
  revalidateVendor(slug)
  revalidatePath('/backlinks')
  return { error: null, ok: true }
}

/** Send one waiting order through the vendor's API. The backend sends it at most once. */
export async function sendOrderAction(
  slug: string,
  orderId: number,
  _prev: FormState,
  _form: FormData,
): Promise<FormState> {
  try {
    await api(`${vendorPath(slug)}/orders/${orderId}/send/`, { method: 'POST', body: {} })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not send the order.' }
  }
  revalidateVendor(slug)
  return { error: null, ok: true }
}

/** After an unclear send: the vendor's order id if it went through, or that it wasn't placed. */
export async function recordOrderOutcomeAction(
  slug: string,
  orderId: number,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const notPlaced = form.get('outcome') === 'not_placed'
  try {
    await api(`${vendorPath(slug)}/orders/${orderId}/outcome/`, {
      method: 'POST',
      body: {
        provider_order_id: notPlaced ? '' : String(form.get('provider_order_id') ?? '').trim(),
        not_placed: notPlaced,
      },
    })
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : 'Could not save that.' }
  }
  revalidateVendor(slug)
  return { error: null, ok: true }
}
