'use client'

import { Download } from 'lucide-react'
import { useRef, useState, useTransition, type ReactNode } from 'react'

import { bulkAddBacklinkDomainsAction, previewBacklinkImportAction, type BulkAddState, type ImportPreview, type ImportRow } from '@/lib/actions'

import { CURRENCIES, DOMAIN_TYPES, LINK_RELS } from './BacklinkDomainFields'

const labelCls = 'mb-1 block text-[12px] text-ink-2'
const PREVIEW_ROWS = 8
const REL_LABEL: Record<string, string> = Object.fromEntries(LINK_RELS.map((t) => [t.value, t.label]))
const DOMAIN_TYPE_LABEL: Record<string, string> = Object.fromEntries(DOMAIN_TYPES.map((t) => [t.value, t.label]))

function price(amount: string, currency: string): string {
  const n = Number(amount)
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(n)
  } catch {
    return `${amount} ${currency}`
  }
}

type Props = {
  /** On a vendor's page: save straight to that vendor. */
  vendor?: string
  vendorName?: string
  skuRequired?: boolean
  /** In the vendor form: hand the checked rows to the form instead of saving. */
  onRows?: (rows: ImportRow[]) => void
  onClose: () => void
}

/**
 * Upload a vendor price list (.xlsx / .csv), preview what was read, then save
 * it to the vendor or add it to the vendor form. Nothing is saved on preview.
 */
export function BulkImportDomains({ vendor, vendorName, skuRequired, onRows, onClose }: Props): ReactNode {
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<BulkAddState | null>(null)
  const [reading, startReading] = useTransition()
  const [saving, startSaving] = useTransition()

  // Inputs are read by ref, not by name: this panel also sits inside the vendor form,
  // where a nested <form> isn't allowed and named fields would be posted with the vendor.
  const fileRef = useRef<HTMLInputElement>(null)
  const currencyRef = useRef<HTMLSelectElement>(null)
  const leadRef = useRef<HTMLInputElement>(null)

  function read(): void {
    const file = fileRef.current?.files?.[0]
    if (!file) return setError('Choose an .xlsx or .csv file.')
    const data = new FormData()
    data.set('file', file)
    data.set('currency', currencyRef.current?.value ?? 'USD')
    data.set('lead_time_days', leadRef.current?.value || '7')
    setResult(null)
    startReading(async () => {
      const res = await previewBacklinkImportAction(data)
      setError(res.error)
      setPreview(res.preview ?? null)
    })
  }

  const rows = preview?.rows ?? []
  const missingSku = skuRequired ? rows.filter((r) => !r.sku).length : 0

  return (
    <div className="w-full space-y-4 rounded-[22px] border border-line bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-ink">Bulk import domains{vendorName ? ` to ${vendorName}` : ''}</h3>
        <a href="/backlink-domains-template.xlsx" download className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-2 hover:text-ink">
          <Download size={13} strokeWidth={1.8} aria-hidden="true" />Excel template
        </a>
      </div>
      <p className="text-[13px] text-ink-2">
        Fill in the template and upload it (.xlsx or .csv). Each row needs <span className="font-medium text-ink">Site, Link type, Domain type, DA, DR, Spam score, Organic traffic, Niches</span> and <span className="font-medium text-ink">Our cost</span>.
        Country, Customer price and Delivery days are optional. The template&apos;s Help sheet explains each column.
      </p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="col-span-2 md:col-span-2">
          <label htmlFor="import_file" className={labelCls}>File</label>
          <input id="import_file" ref={fileRef} type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" className="field py-1.5 file:mr-3 file:rounded-full file:border-0 file:bg-mist file:px-3 file:py-1 file:text-[12px] file:text-ink" />
        </div>
        <div>
          <label htmlFor="import_currency" className={labelCls}>Currency <span className="text-ink-3">(if not in file)</span></label>
          <select id="import_currency" ref={currencyRef} defaultValue="USD" className="field">
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="import_lead" className={labelCls}>Delivery days <span className="text-ink-3">(if not in file)</span></label>
          <input id="import_lead" ref={leadRef} type="number" min={1} max={120} defaultValue={7} className="field tabular-nums" />
        </div>
        <p className="col-span-2 text-[12px] text-ink-3 md:col-span-4">
          Rows without a customer price are saved but not shown to customers until they&apos;re priced, and have no margin until then.
        </p>
        <div className="col-span-2 flex flex-wrap items-center gap-3 md:col-span-4">
          <button type="button" onClick={read} disabled={reading} className="btn btn-solid">{reading ? 'Reading…' : preview ? 'Read again' : 'Preview'}</button>
          <button type="button" onClick={onClose} className="btn">Close</button>
          {error ? <p role="alert" className="text-[13px] text-danger">{error}</p> : null}
        </div>
      </div>

      {preview ? (
        <div className="space-y-3 border-t border-line-soft pt-4">
          <p className="text-[13px] text-ink">
            <span className="font-semibold">{rows.length.toLocaleString('en-US')} domains ready</span>
            {preview.error_count ? <span className="text-danger"> · {preview.error_count} {preview.error_count === 1 ? 'row has' : 'rows have'} a problem and will be left out</span> : null}
            {preview.skipped ? <span className="text-ink-3"> · {preview.skipped} blank or header {preview.skipped === 1 ? 'row' : 'rows'} skipped</span> : null}
          </p>

          {rows.length ? (
            <div className="overflow-x-auto rounded-[16px] border border-line-soft">
              <table className="w-full min-w-[760px] text-[13px]">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-ink-2">
                    <th className="px-3 py-2 font-medium">Domain</th>
                    <th className="px-3 py-2 font-medium">Link type</th>
                    <th className="px-3 py-2 font-medium">Domain type</th>
                    <th className="px-3 py-2 text-right font-medium">DA</th>
                    <th className="px-3 py-2 text-right font-medium">DR</th>
                    <th className="px-3 py-2 text-right font-medium">Our cost</th>
                    <th className="px-3 py-2 text-right font-medium">Customer price</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, PREVIEW_ROWS).map((r) => (
                    <tr key={`${r.domain}-${r.link_type}`} className="border-t border-line-soft">
                      <td className="max-w-[240px] truncate px-3 py-2 text-ink">{r.domain}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-ink-2">{REL_LABEL[r.link_rel] ?? r.link_rel}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-ink-2">{DOMAIN_TYPE_LABEL[r.domain_type] ?? r.domain_type}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{r.domain_authority}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{r.domain_rank}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{price(r.wholesale, r.currency)}</td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">{r.retail ? price(r.retail, r.currency) : <span className="font-normal text-ink-3">Not priced</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > PREVIEW_ROWS ? <p className="border-t border-line-soft px-3 py-2 text-[12px] text-ink-3">and {(rows.length - PREVIEW_ROWS).toLocaleString('en-US')} more</p> : null}
            </div>
          ) : null}

          {preview.errors.length ? (
            <details className="text-[12px] text-ink-2">
              <summary className="cursor-pointer text-danger">Show the {preview.error_count} {preview.error_count === 1 ? 'problem' : 'problems'}</summary>
              <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto">
                {preview.errors.map((e) => (
                  <li key={`${e.row}-${e.domain}`}>Row {e.row}{e.domain ? ` (${e.domain})` : ''}: {e.message}</li>
                ))}
              </ul>
            </details>
          ) : null}

          {missingSku ? (
            <p className="text-[13px] text-danger">{vendorName} needs its listing ID for every domain: add a Listing ID column to the file.</p>
          ) : null}

          {rows.length && !missingSku ? (
            <div className="flex flex-wrap items-center gap-3">
              {onRows ? (
                <button type="button" onClick={() => onRows(rows)} className="btn btn-solid">
                  Add {rows.length.toLocaleString('en-US')} domains to this vendor
                </button>
              ) : vendor ? (
                <button
                  type="button"
                  disabled={saving || Boolean(result?.added !== undefined && !result.error)}
                  onClick={() => startSaving(async () => setResult(await bulkAddBacklinkDomainsAction(vendor, rows)))}
                  className="btn btn-solid"
                >
                  {result && !result.error ? 'Imported' : saving ? 'Importing…' : `Import ${rows.length.toLocaleString('en-US')} domains`}
                </button>
              ) : null}
              {result?.error ? <p role="alert" className="text-[13px] text-danger">{result.error}</p> : null}
              {result && !result.error ? (
                <p role="status" className="text-[13px] text-success">
                  Added {result.added}.{result.skippedCount ? ` Skipped ${result.skippedCount} already listed.` : ''}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
