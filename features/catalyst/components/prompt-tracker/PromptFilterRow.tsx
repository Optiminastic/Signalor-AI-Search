import { SEARCH_FIELD } from '@/features/catalyst/components/control-styles'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { PromptDateFilter } from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { PromptListFilters, ResultFilter } from '@/features/catalyst/prompt-list-filters'
import { ENGINE_ORDER } from '@/features/catalyst/prompt-trend'
import { Plus, Search } from '@/lib/icons'

const ENGINES = [
  { value: '', label: 'All engines' },
  ...ENGINE_ORDER.map(value => ({ value, label: engineLabel(value) })),
]
const RESULTS: { value: ResultFilter; label: string }[] = [
  { value: '', label: 'All results' },
  { value: 'named', label: 'Names you' },
  { value: 'never', label: 'Never names you' },
  { value: 'competitor', label: 'Competitor cited' },
]
const TYPES = [
  { value: '', label: 'All types' },
  { value: 'organic', label: 'Organic' },
  { value: 'branded', label: 'Branded' },
  { value: 'competitive', label: 'Competitive' },
]
const INTENTS = [
  { value: '', label: 'All intents' },
  { value: 'informational', label: 'Informational' },
  { value: 'transactional', label: 'Transactional' },
]

type Patch = (patch: Partial<PromptListFilters>) => void

function PromptSearch({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}): JSX.Element {
  return (
    <div className="relative w-full @2xl:w-[230px]">
      <Search
        size={15}
        className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cat-ink-3)]"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search prompts"
        aria-label="Search prompts"
        className={SEARCH_FIELD}
      />
    </div>
  )
}

function Selects({
  filters,
  onChange,
}: {
  filters: PromptListFilters
  onChange: Patch
}): JSX.Element {
  return (
    <>
      <ToolbarSelect
        quiet
        label="AI engine"
        value={filters.engine}
        options={ENGINES}
        onChange={engine => onChange({ engine })}
      />
      <ToolbarSelect
        quiet
        label="Result"
        value={filters.result}
        options={RESULTS}
        onChange={result => onChange({ result })}
      />
      <ToolbarSelect
        quiet
        label="Prompt type"
        value={filters.type}
        options={TYPES}
        onChange={type => onChange({ type })}
      />
      <ToolbarSelect
        quiet
        label="Intent"
        value={filters.intent}
        options={INTENTS}
        onChange={intent => onChange({ intent })}
      />
    </>
  )
}

interface PromptFilterRowProps {
  filters: PromptListFilters
  onChange: Patch
  /** False until there is a prompt to filter. */
  showFilters: boolean
  onNewPrompt: () => void
}

/** Search, filters and "New prompt" in one row at the top of the card. */
export function PromptFilterRow(props: PromptFilterRowProps): JSX.Element {
  const { filters, onChange, showFilters, onNewPrompt } = props
  return (
    // z-40 keeps the date panel above the diagrams below.
    <div className="relative z-40 flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-[var(--cat-border)] px-3 py-2.5">
      <h1 className="sr-only">Prompt Tracker</h1>
      {showFilters && (
        <>
          <PromptSearch value={filters.search} onChange={search => onChange({ search })} />
          <Selects filters={filters} onChange={onChange} />
        </>
      )}
      <div className="ml-auto flex items-center gap-2">
        {showFilters && (
          <PromptDateFilter filter={filters.date} onChange={date => onChange({ date })} />
        )}
        <PrimaryButton icon={Plus} onClick={onNewPrompt}>
          New prompt
        </PrimaryButton>
      </div>
    </div>
  )
}
