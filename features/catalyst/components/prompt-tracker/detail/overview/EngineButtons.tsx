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

interface EngineButtonsProps {
  choices: EngineChoice[]
  selected: string
  onSelect: (engine: string) => void
}

const PILL = 'shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-medium'

function Status({ result }: { result: PromptEngineResult | undefined }): JSX.Element {
  if (!result) return <span className={`${PILL} text-[var(--cat-ink-3)]`}>No answer</span>
  if (result.brandCited) {
    return <span className={`${PILL} bg-[rgba(47,190,126,0.12)] text-[#1e8a5c]`}>Cited</span>
  }
  if (result.mentioned) {
    return (
      <span className={`${PILL} bg-[var(--cat-hover)] text-[var(--cat-ink-2)]`}>Mentioned</span>
    )
  }
  return (
    <span className={`${PILL} bg-[var(--cat-hover)] text-[var(--cat-ink-3)]`}>Not mentioned</span>
  )
}

function mentionsLabel(choice: EngineChoice): string {
  if (!choice.result) return 'No answer this day'
  return `${choice.mentions} ${choice.mentions === 1 ? 'mention' : 'mentions'}`
}

/** One button per AI engine; the chosen one's answer opens below. */
export function EngineButtons({ choices, selected, onSelect }: EngineButtonsProps): JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="AI engines"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {choices.map(choice => {
        const on = choice.engine === selected
        return (
          <button
            key={choice.engine}
            type="button"
            role="tab"
            aria-selected={on}
            disabled={!choice.result}
            onClick={() => onSelect(choice.engine)}
            className={`flex items-center gap-3 rounded-2xl border bg-[var(--cat-card)] px-5 py-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              on
                ? 'border-[var(--cat-ink)] shadow-[0_0_0_1px_var(--cat-ink)]'
                : 'border-[var(--cat-card-border)] hover:bg-[var(--cat-hover)]'
            }`}
          >
            <EngineLogo name={choice.label} size={26} />
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-semibold text-[var(--cat-ink)]">
                {choice.label}
              </span>
              <span className="block text-[13px] text-[var(--cat-ink-3)] tabular-nums">
                {mentionsLabel(choice)}
              </span>
            </span>
            <Status result={choice.result} />
          </button>
        )
      })}
    </div>
  )
}
