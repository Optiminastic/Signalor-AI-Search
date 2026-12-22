import type { DraftRow } from '@/features/catalyst/plan/plan-import-text'
import { OWNER_LABEL, PILLAR_LABEL } from '@/features/catalyst/plan/plan-types'
import type { DraftEdit } from '@/hooks/useDeliverableImport'
import { X } from '@/lib/icons'

const SELECT =
  'h-7 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-1.5 text-[12px] text-[var(--cat-ink)] focus:border-[#e04a3d] focus:outline-none'

interface DraftRowItemProps {
  row: DraftRow
  onEdit: (edit: DraftEdit) => void
  onRemove: () => void
}

/** Always takes the same width, so the selects line up whether or not a row has guesses. */
function AutoTag({ show }: { show: boolean }): JSX.Element {
  return (
    <span
      title={show ? "Guessed from the title; change it if it's wrong" : undefined}
      className="w-7 text-[10.5px] text-[var(--cat-ink-3)]"
    >
      {show ? 'auto' : ''}
    </span>
  )
}

interface LabelSelectProps<T extends string> {
  label: string
  value: T
  labels: Record<T, string>
  guessed: boolean
  onChange: (value: T) => void
}

/** A small select with an "auto" note when the value was guessed. */
function LabelSelect<T extends string>({
  label,
  value,
  labels,
  guessed,
  onChange,
}: LabelSelectProps<T>): JSX.Element {
  return (
    <span className="flex items-center gap-1">
      <select
        aria-label={label}
        value={value}
        onChange={e => onChange(e.target.value as T)}
        className={SELECT}
      >
        {(Object.keys(labels) as T[]).map(key => (
          <option key={key} value={key}>
            {labels[key]}
          </option>
        ))}
      </select>
      <AutoTag show={guessed} />
    </span>
  )
}

/** One imported deliverable to review: its title, a pillar and owner to correct, remove. */
export function DraftRowItem({ row, onEdit, onRemove }: DraftRowItemProps): JSX.Element {
  return (
    <li className="flex items-center gap-2 border-t border-[var(--cat-card-border)] px-3 py-2 first:border-t-0">
      <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--cat-ink)]" title={row.title}>
        {row.title}
      </span>
      <LabelSelect
        label={`Pillar for ${row.title}`}
        value={row.pillar}
        labels={PILLAR_LABEL}
        guessed={row.pillarGuessed}
        onChange={pillar => onEdit({ pillar })}
      />
      <LabelSelect
        label={`Owner for ${row.title}`}
        value={row.owner}
        labels={OWNER_LABEL.agency}
        guessed={row.ownerGuessed}
        onChange={owner => onEdit({ owner })}
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${row.title}`}
        className="grid size-7 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={14} />
      </button>
    </li>
  )
}
