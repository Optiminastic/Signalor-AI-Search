'use client'

import { DraftPreview } from '@/features/catalyst/components/plan/DraftPreview'
import { ImportFileDrop } from '@/features/catalyst/components/plan/ImportFileDrop'
import { ImportPasteBox } from '@/features/catalyst/components/plan/ImportPasteBox'
import { ImportSourcePicker } from '@/features/catalyst/components/plan/ImportSourcePicker'
import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { EXCEL_ACCEPT, WORD_ACCEPT } from '@/features/catalyst/plan/plan-import-file'
import { useDeliverableImport, type DeliverableImport } from '@/hooks/useDeliverableImport'
import { ArrowLeft, Plus } from '@/lib/icons'

const ENGINE_NAME = { chatgpt: 'ChatGPT', claude: 'Claude' } as const

/** The paste box or the file drop, for the chosen source. */
function SourceInput({ im }: { im: DeliverableImport }): JSX.Element {
  if (im.source === 'chatgpt' || im.source === 'claude') {
    return <ImportPasteBox engine={ENGINE_NAME[im.source]} text={im.text} onText={im.setText} />
  }
  const excel = im.source === 'excel'
  return (
    <ImportFileDrop
      kind={excel ? 'Excel' : 'Word'}
      accept={excel ? EXCEL_ACCEPT : WORD_ACCEPT}
      fileName={im.fileName}
      busy={im.busy}
      onFile={im.readFile}
    />
  )
}

function Footer({ im, onCancel }: { im: DeliverableImport; onCancel: () => void }): JSX.Element {
  const pasting = im.source === 'chatgpt' || im.source === 'claude'
  if (im.draft) {
    const count = im.draft.rows.length
    return (
      <div className="flex justify-between gap-2">
        <button type="button" onClick={im.back} className={PLAN_OUTLINE_BUTTON}>
          <ArrowLeft size={14} strokeWidth={2} />
          Back
        </button>
        <PrimaryButton icon={Plus} onClick={() => im.confirm()} disabled={count === 0}>
          Add {count} to Plan
        </PrimaryButton>
      </div>
    )
  }
  return (
    <div className="flex justify-end gap-2">
      <button type="button" onClick={onCancel} className={PLAN_OUTLINE_BUTTON}>
        Cancel
      </button>
      {pasting && (
        <PrimaryButton onClick={im.readText} disabled={im.text.trim() === ''}>
          Find deliverables
        </PrimaryButton>
      )}
    </div>
  )
}

/** Import deliverables from ChatGPT, Claude, Excel or Word, with a review step before adding. */
export function ImportDeliverables({ onClose }: { onClose: () => void }): JSX.Element {
  const im = useDeliverableImport(onClose)
  return (
    <div className="mt-4 flex flex-col gap-4">
      {!im.draft && <ImportSourcePicker value={im.source} onChange={im.setSource} />}
      {im.draft ? (
        <DraftPreview draft={im.draft} onEdit={im.editRow} onRemove={im.removeRow} />
      ) : (
        <SourceInput im={im} />
      )}
      {im.error && (
        <p role="alert" className="text-[12px] text-[#c13b2f] dark:text-[#f87171]">
          {im.error}
        </p>
      )}
      <Footer im={im} onCancel={onClose} />
    </div>
  )
}
