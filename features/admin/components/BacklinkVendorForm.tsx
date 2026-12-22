'use client'

import { Plus, Upload, X } from 'lucide-react'
import { startTransition, useActionState, useRef, useState, type ReactNode } from 'react'

import {
  createBacklinkVendorAction,
  type FormState,
  type ImportRow,
} from '@/features/admin/lib/actions'

import { BacklinkDomainFields } from './BacklinkDomainFields'
import { BulkImportDomains } from './BulkImportDomains'

const labelCls = 'mb-1 block text-[12px] text-ink-2'

/** Onboard a vendor and, optionally, its first domains, saved together. */
export function BacklinkVendorForm(): ReactNode {
  const [state, action, pending] = useActionState<FormState, FormData>(createBacklinkVendorAction, {
    error: null,
  })
  const [rows, setRows] = useState<number[]>([1])
  const [next, setNext] = useState(2)
  const [importing, setImporting] = useState(false)
  const [imported, setImported] = useState<ImportRow[]>([])
  const formRef = useRef<HTMLFormElement>(null)
  const total = rows.length + imported.length

  function takeImport(list: ImportRow[]): void {
    // Drop hand-entry rows left empty, so they don't block saving.
    const form = formRef.current
    setRows(
      rows.filter(r =>
        (form?.elements.namedItem(`d${r}_domain`) as HTMLInputElement | null)?.value.trim(),
      ),
    )
    setImported(list)
    setImporting(false)
  }

  return (
    <form
      ref={formRef}
      // Submitted by hand: a form action makes React clear every field afterwards, even when the server says no.
      onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="space-y-5"
    >
      <input type="hidden" name="rows" value={rows.join(',')} />
      <input type="hidden" name="imported" value={JSON.stringify(imported)} />

      <section className="border-line bg-card space-y-3 rounded-[22px] border p-5">
        <h2 className="text-ink text-[15px] font-semibold">Vendor</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="display_name" className={labelCls}>
              Name
            </label>
            <input
              id="display_name"
              name="display_name"
              required
              minLength={2}
              maxLength={120}
              placeholder="Link Kings"
              autoComplete="off"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="homepage_url" className={labelCls}>
              Website <span className="text-ink-3">(optional)</span>
            </label>
            <input
              id="homepage_url"
              name="homepage_url"
              type="url"
              maxLength={500}
              placeholder="https://linkkings.io"
              className="field"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="notes" className={labelCls}>
              Notes <span className="text-ink-3">(optional: contact, payment terms)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              maxLength={2000}
              className="field min-h-[64px] resize-y py-2"
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-ink text-[15px] font-semibold">Domains</h2>
          <p className="text-ink-2 text-[13px]">
            The sites this vendor sells links on. Optional here: you can add them later from the
            vendor&apos;s page.
          </p>
        </div>
        {rows.map((r, i) => (
          <fieldset
            key={r}
            aria-label={`Domain ${i + 1}`}
            className="border-line bg-card space-y-3 rounded-[22px] border p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-ink text-[13px] font-medium">Domain {i + 1}</h3>
              <button
                type="button"
                onClick={() => setRows(rows.filter(x => x !== r))}
                className="btn btn-sm"
                aria-label={`Remove domain ${i + 1}`}
              >
                <X size={13} strokeWidth={1.8} aria-hidden="true" />
                Remove
              </button>
            </div>
            <BacklinkDomainFields prefix={`d${r}_`} />
          </fieldset>
        ))}
        {imported.length ? (
          <div className="border-line bg-card flex flex-wrap items-center justify-between gap-3 rounded-[22px] border px-5 py-4">
            <div className="min-w-0">
              <p className="text-ink text-[13px] font-medium">
                {imported.length.toLocaleString('en-US')} domains from the imported file
              </p>
              <p className="text-ink-3 truncate text-[12px]">
                {imported
                  .slice(0, 4)
                  .map(d => d.domain)
                  .join(', ')}
                {imported.length > 4 ? `, and ${imported.length - 4} more` : ''}
              </p>
            </div>
            <button type="button" onClick={() => setImported([])} className="btn btn-sm">
              <X size={13} strokeWidth={1.8} aria-hidden="true" />
              Remove imported
            </button>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {rows.length < 50 ? (
            <button
              type="button"
              onClick={() => {
                setRows([...rows, next])
                setNext(next + 1)
              }}
              className="btn"
            >
              <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
              {rows.length ? 'Add another domain' : 'Add a domain'}
            </button>
          ) : null}
          <button
            type="button"
            aria-expanded={importing}
            onClick={() => setImporting(!importing)}
            className="btn"
          >
            <Upload size={14} strokeWidth={1.8} aria-hidden="true" />
            {imported.length ? 'Import a different file' : 'Bulk import'}
          </button>
        </div>
        {importing ? (
          <BulkImportDomains onRows={takeImport} onClose={() => setImporting(false)} />
        ) : null}
      </section>

      <div className="border-line-soft flex flex-wrap items-center gap-3 border-t pt-4">
        <button type="submit" disabled={pending} className="btn btn-solid">
          {pending
            ? 'Saving…'
            : `Add vendor${total ? ` and ${total.toLocaleString('en-US')} ${total === 1 ? 'domain' : 'domains'}` : ''}`}
        </button>
        <p className="text-ink-3 text-[12px]">The vendor starts off, hidden from customers.</p>
        {state.error ? (
          <p role="alert" className="text-danger w-full text-[13px]">
            {state.error}
          </p>
        ) : null}
      </div>
    </form>
  )
}
