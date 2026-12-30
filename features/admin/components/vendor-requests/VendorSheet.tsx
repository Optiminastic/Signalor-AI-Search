'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'

import { env } from '@/lib/env'

type Row = {
  id: number
  domain: string
  link_type: 'follow' | 'nofollow'
  target_url: string
  anchor_text: string
  notes: string
  vendor_status: '' | 'in_progress' | 'published' | 'cannot_do'
  live_url: string
  published_on: string | null
  vendor_note: string
  check_status: 'not_checked' | 'checking' | 'found' | 'wrong_rel' | 'not_found' | 'error'
  check_detail: string
  review: 'pending' | 'approved' | 'sent_back'
  review_note: string
  locked: boolean
}

type Sheet = {
  vendor_name: string
  message: string
  due_on: string | null
  expires_at: string
  items: Row[]
}

const API = `${env.NEXT_PUBLIC_API_URL}/api/vendor-requests/`

const CHECK: Record<Row['check_status'], string> = {
  not_checked: '',
  checking: 'Checking the link…',
  found: '✓ Link found on the page',
  wrong_rel: '⚠ Link found, but with the wrong type',
  not_found: '✕ We could not find the link on that page',
  error: "⚠ We couldn't open that page",
}

async function call<T>(token: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-Vendor-Token': token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg =
      (data as { error?: { message?: string }; detail?: string }).error?.message ??
      (data as { detail?: string }).detail
    throw new Error(
      res.status === 429
        ? 'Too many requests. Wait a minute and try again.'
        : (msg ?? 'Something went wrong.'),
    )
  }
  return data as T
}

function fmt(d: string): string {
  return new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function RowEditor({
  row,
  token,
  onSaved,
}: {
  row: Row
  token: string
  onSaved: (r: Row) => void
}): ReactNode {
  const [status, setStatus] = useState(row.vendor_status)
  const [url, setUrl] = useState(row.live_url)
  const [date, setDate] = useState(row.published_on ?? '')
  const [note, setNote] = useState(row.vendor_note)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const dirty =
    status !== row.vendor_status ||
    url !== row.live_url ||
    date !== (row.published_on ?? '') ||
    note !== row.vendor_note

  const save = async (): Promise<void> => {
    setSaving(true)
    setError(null)
    try {
      const r = await call<Row>(token, `items/${row.id}/`, {
        vendor_status: status,
        live_url: url.trim(),
        published_on: date || null,
        vendor_note: note,
      })
      onSaved(r)
      setSaved(true)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const disabled = row.locked || saving
  return (
    <tr className="border-line-soft border-t align-top">
      <td className="px-3 py-3 text-[13px]">
        <div className="text-ink font-medium">{row.domain}</div>
        <div className="text-ink-2 break-all">Link to: {row.target_url}</div>
        <div className="text-ink-2">
          Anchor: &ldquo;{row.anchor_text}&rdquo; · {row.link_type}
        </div>
        {row.notes ? <div className="text-ink-3 mt-1">{row.notes}</div> : null}
      </td>
      <td className="px-3 py-3">
        <select
          value={status}
          disabled={disabled}
          onChange={e => setStatus(e.target.value as Row['vendor_status'])}
          className="field text-[13px]"
          aria-label={`Status for ${row.domain}`}
        >
          <option value="">Not started</option>
          <option value="in_progress">In progress</option>
          <option value="published">Published</option>
          <option value="cannot_do">Can&apos;t do</option>
        </select>
      </td>
      <td className="space-y-1.5 px-3 py-3">
        <input
          type="url"
          value={url}
          disabled={disabled}
          onChange={e => setUrl(e.target.value)}
          placeholder={`https://${row.domain}/your-article`}
          className="field text-[13px]"
          aria-label={`Live article link for ${row.domain}`}
        />
        <input
          type="date"
          value={date}
          disabled={disabled}
          onChange={e => setDate(e.target.value)}
          className="field w-[170px] text-[13px]"
          aria-label="Published on"
        />
        {row.check_status !== 'not_checked' ? (
          <p
            className={`text-[12px] ${row.check_status === 'found' ? 'text-success' : row.check_status === 'checking' ? 'text-ink-2' : 'text-danger'}`}
          >
            {CHECK[row.check_status]}
            {row.check_detail && row.check_status !== 'found' ? ` (${row.check_detail})` : ''}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-3">
        <textarea
          value={note}
          disabled={disabled}
          onChange={e => setNote(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder={status === 'cannot_do' ? 'Why it can’t be done (required)' : 'Optional note'}
          className="field text-[13px]"
          aria-label="Note"
        />
      </td>
      <td className="space-y-1.5 px-3 py-3 text-[12px]">
        {row.locked ? (
          <span className="text-success font-medium">Approved ✓</span>
        ) : (
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={save}
            className="btn btn-sm btn-solid"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        )}
        {row.review === 'sent_back' ? (
          <p className="text-warning">
            Signalor asked for a change: &ldquo;{row.review_note}&rdquo;
          </p>
        ) : null}
        {saved && !dirty && !error ? <p className="text-success">Saved</p> : null}
        {error ? (
          <p role="alert" className="text-danger">
            {error}
          </p>
        ) : null}
      </td>
    </tr>
  )
}

/** The vendor's private sheet. The secret is after "#", so it never reaches any server log. */
export function VendorSheet(): ReactNode {
  const [token, setToken] = useState('')
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (t: string): Promise<void> => {
    try {
      setSheet(await call<Sheet>(t, ''))
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    const t = window.location.hash.slice(1)
    if (!t) {
      setError('This link is incomplete. Open the full link Signalor sent you.')
      return
    }
    setToken(t)
    void load(t)
  }, [load])

  // While a link is being checked, refresh every few seconds.
  const checking = sheet?.items.some(i => i.check_status === 'checking')
  useEffect(() => {
    if (!checking || !token) return
    const id = window.setInterval(() => void load(token), 4000)
    return () => window.clearInterval(id)
  }, [checking, token, load])

  if (error)
    return (
      <main className="mx-auto max-w-[640px] px-5 py-16">
        <h1 className="text-ink text-[22px] font-semibold">Work request</h1>
        <p className="text-ink-2 mt-3 text-[14px]">{error}</p>
      </main>
    )
  if (!sheet)
    return (
      <main className="mx-auto max-w-[640px] px-5 py-16">
        <p className="text-ink-2 text-[14px]">Loading…</p>
      </main>
    )

  const done = sheet.items.filter(
    i => i.vendor_status === 'published' || i.vendor_status === 'cannot_do',
  ).length
  return (
    <main className="mx-auto max-w-[1200px] space-y-5 px-5 py-10">
      <header className="space-y-1.5">
        <p className="text-ink-3 text-[12px] font-medium tracking-[0.04em] uppercase">
          Signalor.ai · work request
        </p>
        <h1 className="text-ink text-[24px] font-semibold">Live links for {sheet.vendor_name}</h1>
        <p className="text-ink-2 text-[14px]">
          For each order, add the link of the published article and save the row. We check that our
          link is on the page; Signalor then reviews it. {done} of {sheet.items.length} done
          {sheet.due_on ? ` · due ${fmt(sheet.due_on)}` : ''} · this link works until{' '}
          {fmt(sheet.expires_at)}.
        </p>
        {sheet.message ? (
          <p className="bg-card text-ink rounded-[18px] px-4 py-3 text-[14px]">
            &ldquo;{sheet.message}&rdquo;
          </p>
        ) : null}
      </header>
      <div className="well bg-card overflow-x-auto rounded-[24px] px-2 py-1">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="text-ink-3 text-[11px] tracking-[0.04em] uppercase">
              <th className="px-3 py-2.5 font-medium">Order</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-3 py-2.5 font-medium">Live article link · published on</th>
              <th className="px-3 py-2.5 font-medium">Note</th>
              <th className="px-3 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {sheet.items.map(row => (
              <RowEditor
                key={`${row.id}-${row.review}-${row.locked}`}
                row={row}
                token={token}
                onSaved={r =>
                  setSheet(s =>
                    s ? { ...s, items: s.items.map(i => (i.id === r.id ? r : i)) } : s,
                  )
                }
              />
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-ink-3 text-[12px]">
        Keep this link private: anyone with it can update these rows.
      </p>
    </main>
  )
}
