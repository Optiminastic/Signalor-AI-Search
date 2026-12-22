import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

/** The KPI fields the export needs (a subset of the Overview's Kpi). */
export interface ExportKpi {
  label: string
  value: number | null
  previous: number | null
  unit: '%' | ''
}

/** Quote a CSV cell when it holds a comma, quote or line break. */
function cell(value: string | number | null): string {
  if (value === null) return ''
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function row(values: (string | number | null)[]): string {
  return values.map(cell).join(',')
}

/** The Overview as CSV: the headline numbers, then each brand's visibility per analysis. */
export function overviewCsv(kpis: ExportKpi[], series: PlayerSeries[], labels: string[]): string {
  const lines = [row(['Metric', 'Value', 'Previous', 'Unit'])]
  for (const kpi of kpis)
    lines.push(row([kpi.label, kpi.value, kpi.previous, kpi.unit || 'number']))
  lines.push('')
  lines.push(row(['Analysis', ...series.map(s => (s.isBrand ? `${s.label} (you)` : s.label))]))
  labels.forEach((label, i) => lines.push(row([label, ...series.map(s => s.points[i] ?? null)])))
  return `${lines.join('\n')}\n`
}
