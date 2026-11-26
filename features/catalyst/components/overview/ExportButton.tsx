'use client'

import { overviewCsv, type ExportKpi } from '@/features/catalyst/overview-export'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'
import { Download } from '@/lib/icons'

interface ExportButtonProps {
  kpis: ExportKpi[]
  series: PlayerSeries[]
  labels: string[]
  /** Used in the file name. */
  brand: string
}

function download(fileName: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

/** Downloads the Overview's numbers and chart data as a CSV file. */
export function ExportButton({ kpis, series, labels, brand }: ExportButtonProps): JSX.Element {
  const onClick = (): void => {
    const slug =
      brand
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'brand'
    download(`${slug}-overview.csv`, overviewCsv(kpis, series, labels))
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]"
    >
      <Download size={15} strokeWidth={2} />
      Export data
    </button>
  )
}
