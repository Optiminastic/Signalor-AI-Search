'use client'

import { useMemo } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { MasterSowControls } from '@/features/catalyst/components/plan/MasterSowControls'
import { MasterSowTable } from '@/features/catalyst/components/plan/MasterSowTable'
import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import {
  forecastActivityIds,
  sheetCsv,
  sheetExcel,
  sheetTsv,
  SOW_TIERS,
  toDeliverable,
  type SowActivity,
} from '@/features/catalyst/plan/master-sow'
import { useMasterSow, type MasterSow } from '@/hooks/useMasterSow'
import { downloadCsv, downloadFile } from '@/lib/download-csv'
import { Download, RotateCw } from '@/lib/icons'
import { usePlanStore } from '@/stores/usePlanStore'

const FILE_NAME = 'master-sow'
const EXCEL_TYPE = 'application/vnd.ms-excel'
const SMALL_BUTTON = `${PLAN_OUTLINE_BUTTON} h-8 text-[12.5px]`

/** Reset, Copy for Sheets, CSV and Excel: every activity, with the edits applied. */
function Exports({ sow }: { sow: MasterSow }): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={SMALL_BUTTON} onClick={sow.reset} disabled={!sow.edited}>
        <RotateCw size={14} strokeWidth={2} /> Reset
      </button>
      <CopyButton text={sheetTsv(sow.all)} label="Copy for Sheets" />
      <button
        type="button"
        className={SMALL_BUTTON}
        onClick={() => downloadCsv(`${FILE_NAME}.csv`, sheetCsv(sow.all))}
      >
        <Download size={14} strokeWidth={2} /> .CSV
      </button>
      <button
        type="button"
        className={SMALL_BUTTON}
        onClick={() =>
          downloadFile(`${FILE_NAME}.xls`, sheetExcel(sow.all, 'Master SOW'), EXCEL_TYPE)
        }
      >
        <Download size={14} strokeWidth={2} /> Download Excel
      </button>
    </div>
  )
}

function Header({ sow }: { sow: MasterSow }): JSX.Element {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="max-w-[640px] min-w-0">
        <p className="text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
          Sheet 1 · Master SOW
        </p>
        <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">
          Universal SEO, AEO & GEO SOW Template ({sow.all.length} activities)
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          A brand-agnostic template with page quantities and a recommended prep & share SLA. Edit
          any dashed cell before exporting; edits are saved for this brand.
        </p>
      </div>
      <Exports sow={sow} />
    </div>
  )
}

/** Plan > Master SOW Sheet: the 30-activity template, filterable, editable and exportable. */
export function MasterSowSheet(): JSX.Element {
  const sow = useMasterSow()
  const { deliverables, add } = usePlanStore()
  const inForecast = useMemo(
    () => forecastActivityIds(deliverables.map(d => d.title)),
    [deliverables],
  )
  const tier = SOW_TIERS.find(t => t.value === sow.tier)?.label ?? ''
  return (
    <div className="flex flex-col gap-4 p-4">
      <Header sow={sow} />
      <MasterSowControls sow={sow} />
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        Showing {sow.rows.length} of {sow.counts.all} activities · {tier}
      </p>
      <MasterSowTable
        rows={sow.rows}
        onEdit={sow.edit}
        inForecast={inForecast}
        onAdd={(a: SowActivity) => add(toDeliverable(a))}
      />
    </div>
  )
}
