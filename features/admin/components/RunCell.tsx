import type { ReactNode } from 'react'

import { fmtRelative, integrationLabel, titleCase } from '@/features/admin/lib/format'

import { Pill, statusTone } from './ui'

type Run = { status: string; created_at: string; error?: string } | null

/** Latest-analysis cell: status pill over a quiet relative time, never wrapping mid-phrase. */
export function RunCell({ run }: { run: Run }): ReactNode {
  if (!run) return <span className="text-ink-3">Never analysed</span>
  return (
    <div className="flex flex-col items-start gap-0.5" title={run.error || undefined}>
      <Pill tone={statusTone(run.status)}>{titleCase(run.status)}</Pill>
      <span className="text-ink-3 text-[12px] whitespace-nowrap">
        {fmtRelative(run.created_at)}
      </span>
    </div>
  )
}

export function IntegrationsCell({ providers }: { providers: string[] }): ReactNode {
  if (providers.length === 0) return <span className="text-ink-3">–</span>
  return (
    <div className="flex flex-wrap gap-1">
      {providers.map(p => (
        <span
          key={p}
          className="bg-mist text-ink-2 rounded-sm px-2 py-0.5 text-[11px] whitespace-nowrap"
        >
          {integrationLabel(p)}
        </span>
      ))}
    </div>
  )
}
