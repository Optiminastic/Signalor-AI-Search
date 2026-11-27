import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import type { ImportSource } from '@/hooks/useDeliverableImport'
import { FileSpreadsheet, FileText } from '@/lib/icons'

interface SourceOption {
  value: ImportSource
  label: string
  hint: string
  mark: JSX.Element
}

const SOURCES: SourceOption[] = [
  {
    value: 'chatgpt',
    label: 'ChatGPT',
    hint: 'Paste the answer',
    mark: <EngineLogo name="ChatGPT" size={18} />,
  },
  {
    value: 'claude',
    label: 'Claude',
    hint: 'Paste the answer',
    mark: <EngineLogo name="Claude" size={18} />,
  },
  {
    value: 'excel',
    label: 'Excel',
    hint: '.xlsx or .csv',
    mark: <FileSpreadsheet size={18} className="text-[#1d6f42] dark:text-[#4fb37a]" aria-hidden />,
  },
  {
    value: 'word',
    label: 'Word',
    hint: '.docx file',
    mark: <FileText size={18} className="text-[#2b579a] dark:text-[#6f9be0]" aria-hidden />,
  },
]

interface ImportSourcePickerProps {
  value: ImportSource
  onChange: (source: ImportSource) => void
}

/** Where the plan comes from: an AI answer to paste, or an Office file to upload. */
export function ImportSourcePicker({ value, onChange }: ImportSourcePickerProps): JSX.Element {
  return (
    <div
      role="radiogroup"
      aria-label="Import from"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {SOURCES.map(s => {
        const on = s.value === value
        return (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(s.value)}
            className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
              on
                ? 'border-[#e04a3d] bg-[#fdf0ee] dark:bg-[#2a1715]'
                : 'border-[var(--cat-border)] hover:bg-[var(--cat-hover)]'
            }`}
          >
            {s.mark}
            <span className="min-w-0">
              <span className="block text-[13px] font-medium text-[var(--cat-ink)]">{s.label}</span>
              <span className="block text-[11px] text-[var(--cat-ink-3)]">{s.hint}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
