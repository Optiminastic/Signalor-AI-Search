'use client'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

export interface EngineChoice {
  engine: string
  label: string
  /** This engine's answer on the chosen day; undefined when it gave none. */
  result: PromptEngineResult | undefined
  /** Times your brand is named in that answer. */
  mentions: number
}

export interface EngineTabsProps {
  choices: EngineChoice[]
  selected: string
  onSelect: (engine: string) => void
}

function hint(choice: EngineChoice): string {
  if (!choice.result) return 'No response this day'
  return `Names you ${choice.mentions} ${choice.mentions === 1 ? 'time' : 'times'}`
}

function EngineTab({ choice, on, onSelect }: EngineTabProps): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      aria-label={`${choice.label}: ${hint(choice)}`}
      title={hint(choice)}
      disabled={!choice.result}
      onClick={() => onSelect(choice.engine)}
      className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        on
          ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-sm'
          : 'text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
      }`}
    >
      <EngineLogo name={choice.label} size={16} />
      {choice.label}
      {choice.result && (
        <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">{choice.mentions}</span>
      )}
    </button>
  )
}

interface EngineTabProps {
  choice: EngineChoice
  on: boolean
  onSelect: (engine: string) => void
}

/** One tab per AI engine with how often it names you; scrolls sideways when they don't fit. */
export function EngineTabs({ choices, selected, onSelect }: EngineTabsProps): JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="AI engines"
      className="flex max-w-full min-w-0 gap-0.5 overflow-x-auto rounded-lg bg-[var(--cat-track)] p-[3px]"
    >
      {choices.map(choice => (
        <EngineTab
          key={choice.engine}
          choice={choice}
          on={choice.engine === selected}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
