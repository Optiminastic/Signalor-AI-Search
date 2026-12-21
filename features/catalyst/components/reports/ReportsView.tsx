'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { downloadMonthlyReport } from '@/lib/api/reports'
import { Download } from '@/lib/icons'

const FIELD =
  'h-[34px] w-full max-w-sm rounded-lg border border-[var(--cat-card-border)] bg-transparent px-3 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]'

/** Hands the browser a blob as a file download, then lets the object URL go. */
function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function useMonthlyReport(): {
  busy: boolean
  error: string | null
  download: (preparedBy: string) => Promise<void>
} {
  const { slug } = useActiveProject()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const download = async (preparedBy: string): Promise<void> => {
    if (!slug) return
    setBusy(true)
    setError(null)
    try {
      saveBlob(await downloadMonthlyReport(slug, preparedBy), `monthly-report-${slug}.pdf`)
    } catch {
      setError('Could not build the report. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, download }
}

/** Reports: the white-label monthly report an agency can send its client. */
export function ReportsView(): JSX.Element {
  const [preparedBy, setPreparedBy] = useState('')
  const { busy, error, download } = useMonthlyReport()
  return (
    <div className="flex flex-col gap-6 pb-6">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">Reports</h1>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          A monthly PDF for your client: how AI engines see the brand, what went live and what is
          next.
        </p>
      </div>
      <section className="flex flex-col gap-3 rounded-xl border border-[var(--cat-card-border)] p-5">
        <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">Monthly report</h2>
        <p className="text-[12.5px] text-[var(--cat-ink-2)]">
          Covers the last 30 days against the 30 before: the four visibility measures, who AI names
          most often, the fixes that went live and the next steps.
        </p>
        <label className="flex flex-col gap-1.5 text-[12.5px] text-[var(--cat-ink-2)]">
          Prepared by (your agency name, printed in the header)
          <input
            value={preparedBy}
            onChange={e => setPreparedBy(e.target.value)}
            maxLength={80}
            placeholder="Acme Agency"
            className={FIELD}
          />
        </label>
        <div className="flex items-center gap-3">
          <PrimaryButton icon={Download} disabled={busy} onClick={() => void download(preparedBy)}>
            {busy ? 'Building…' : 'Download PDF'}
          </PrimaryButton>
          {error && <span className="text-[12.5px] text-[var(--cat-neg,#E5484D)]">{error}</span>}
        </div>
      </section>
    </div>
  )
}
