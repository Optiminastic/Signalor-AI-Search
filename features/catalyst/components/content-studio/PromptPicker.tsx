'use client'

import { useContentGaps, useGapActions } from '@/hooks/useContentGaps'
import type { ContentGap } from '@/lib/api/content-drafts'

import { Field } from './Field'
import { INPUT } from './settings-patch'

export interface PromptChoice {
  gapId: number | null
  topic: string
  prompts: string[]
}

interface PromptPickerProps {
  value: PromptChoice
  onChange: (value: PromptChoice) => void
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

interface GapRowProps {
  gap: ContentGap
  value: PromptChoice
  onChange: (value: PromptChoice) => void
}

function PromptChecks({ gap, value, onChange }: GapRowProps): JSX.Element {
  const toggle = (text: string): void => {
    const next = value.prompts.includes(text)
      ? value.prompts.filter(p => p !== text)
      : [...value.prompts, text]
    onChange({ ...value, prompts: next })
  }
  return (
    <div className="mt-2 flex flex-col gap-1 pl-6">
      {gap.prompts.map(p => (
        <label
          key={p.text}
          className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[var(--cat-ink-2)]"
        >
          <input
            type="checkbox"
            className="accent-[#e04a3d]"
            checked={value.prompts.includes(p.text)}
            onChange={() => toggle(p.text)}
          />
          <span className="flex-1">{p.text}</span>
          {p.volume ? (
            <span className="text-[11px] text-[var(--cat-ink-3)]">
              {compact.format(p.volume)}/mo
            </span>
          ) : null}
        </label>
      ))}
    </div>
  )
}

function GapRow({ gap, value, onChange }: GapRowProps): JSX.Element {
  const active = value.gapId === gap.id
  const pickGap = (): void =>
    onChange({ gapId: gap.id, topic: gap.topic, prompts: gap.prompts.map(p => p.text) })
  const n = gap.prompts.length
  const frame = active ? 'border-[#e04a3d] bg-[#e04a3d]/5' : 'border-[var(--cat-control-border)]'
  return (
    <div className={`rounded-lg border px-3 py-2.5 ${frame}`}>
      <button
        type="button"
        onClick={pickGap}
        className="flex w-full cursor-pointer items-center gap-2 text-left"
      >
        <input type="radio" readOnly checked={active} className="accent-[#e04a3d]" />
        <span className="flex-1 text-[13px] font-semibold text-[var(--cat-ink)]">{gap.topic}</span>
        <span className="text-[11.5px] text-[var(--cat-ink-3)]">
          {n} prompt{n === 1 ? '' : 's'} AI doesn&apos;t name you for
        </span>
      </button>
      {active ? <PromptChecks gap={gap} value={value} onChange={onChange} /> : null}
    </div>
  )
}

function FindPrompts({ empty }: { empty: boolean }): JSX.Element {
  const { refresh } = useGapActions()
  const failed = refresh.isError ? refresh.error.message || 'Could not find prompts.' : ''
  const none = refresh.isSuccess && empty
  return (
    <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
      <button
        type="button"
        disabled={refresh.isPending}
        onClick={() => refresh.mutate()}
        className="h-[30px] cursor-pointer rounded-lg border border-[var(--cat-control-border)] px-3 font-semibold text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:cursor-wait disabled:opacity-60"
      >
        {refresh.isPending ? 'Finding prompts…' : 'Find prompts'}
      </button>
      <span>Checks your tracked prompts from the last 30 days where AI didn&apos;t name you.</span>
      {none ? (
        <span>None found: every recent prompt already names your brand, or none ran yet.</span>
      ) : null}
      {failed ? <span className="text-[#e04a3d]">{failed}</span> : null}
    </div>
  )
}

/** Step 1: the prompts to answer (where AI doesn't name the brand), or a topic of your own. */
export function PromptPicker({ value, onChange }: PromptPickerProps): JSX.Element {
  const { gaps, isLoading } = useContentGaps()
  const open = gaps.filter(g => g.status === 'open' && g.prompts.length > 0)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12.5px] text-[var(--cat-ink-2)]">
        Pick the prompts this article should answer: questions buyers ask AI where your brand
        isn&apos;t named.
      </p>
      {isLoading ? <p className="text-[12.5px] text-[var(--cat-ink-3)]">Loading prompts…</p> : null}
      {isLoading ? null : <FindPrompts empty={!open.length} />}
      <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto">
        {open.map(g => (
          <GapRow key={g.id} gap={g} value={value} onChange={onChange} />
        ))}
      </div>
      <Field label="Or your own topic" hint="Used instead of prompts when none are picked.">
        <input
          className={INPUT}
          value={value.gapId ? '' : value.topic}
          placeholder="e.g. How to care for an oak dining table"
          onChange={e => onChange({ gapId: null, topic: e.target.value, prompts: [] })}
        />
      </Field>
    </div>
  )
}
