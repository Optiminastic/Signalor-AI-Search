'use client'

import type { KeyboardEvent } from 'react'

import { STRONG_AT, type PromptEntry } from '@/features/catalyst/overview-prompts'

/** How strongly AI names you for a prompt: one hue, light to dark. */
export type Strength = 'missing' | 'partial' | 'strong'

export const STRENGTH_COLOR: Record<Strength, string> = {
  missing: '#bfeef8',
  partial: '#3cc3e0',
  strong: '#0a8fb0',
}
const BAND_HEIGHT = 76
const DIMMED = 0.45
/** A named prompt's stripe never gets thinner than this, so a weak one still shows. */
const MIN_STRIPE = 2

interface SlotProps {
  entry: PromptEntry
  dimmed: boolean
  onEnter: () => void
}

/**
 * One prompt's slot on the light band: a stripe as wide as its visibility (a share
 * of the slot), darker when strong. A prompt that never names you leaves it empty.
 */
function Slot({ entry, dimmed, onEnter }: SlotProps): JSX.Element {
  const strength = strengthOf(entry.visibility)
  return (
    <span
      className="flex h-full flex-1 justify-center transition-opacity duration-150"
      style={{ opacity: dimmed ? DIMMED : 1 }}
      onPointerEnter={onEnter}
    >
      {strength !== 'missing' && (
        <span
          className="h-full"
          style={{
            width: `max(${MIN_STRIPE}px, ${entry.visibility}%)`,
            backgroundColor: STRENGTH_COLOR[strength],
          }}
        />
      )}
    </span>
  )
}

export function strengthOf(visibility: number): Strength {
  if (visibility >= STRONG_AT) return 'strong'
  return visibility > 0 ? 'partial' : 'missing'
}

/** The prompts in the order they were tracked, so strong ones don't merge into one block. */
export function bandOrder(prompts: PromptEntry[]): PromptEntry[] {
  return [...prompts].sort((a, b) => a.id - b.id)
}

interface PromptBandProps {
  prompts: PromptEntry[]
  /** The prompt id being read (hover / arrow keys); null shows the legend. */
  active: number | null
  onActive: (id: number | null) => void
}

function Readout({ entry }: { entry: PromptEntry }): JSX.Element {
  return (
    <p className="flex min-w-0 items-center gap-2 text-[11.5px] text-[var(--cat-ink-2)] tabular-nums">
      <span className="min-w-0 truncate font-medium text-[var(--cat-ink)]">“{entry.prompt}”</span>
      <span className="shrink-0">{entry.visibility}% of answers</span>
      {entry.avgPosition !== null && (
        <span className="shrink-0 text-[var(--cat-ink-3)]">
          · #{entry.avgPosition.toFixed(1)} on average
        </span>
      )}
    </p>
  )
}

function Legend(): JSX.Element {
  return (
    <p className="text-[11.5px] text-[var(--cat-ink-3)]">
      Each stripe is one tracked prompt, darker where AI names you more often. Hover to read one.
    </p>
  )
}

/** The prompts band: one thin stripe per tracked prompt, shaded by how often AI names you for it. */
export function PromptBand({ prompts, active, onActive }: PromptBandProps): JSX.Element {
  const ordered = bandOrder(prompts)
  const at = ordered.findIndex(p => p.id === active)
  const reading = ordered[at]
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    const next = Math.max(0, Math.min(ordered.length - 1, (at < 0 ? -1 : at) + step))
    onActive(ordered[next]?.id ?? null)
  }
  return (
    <div className="flex flex-col gap-2.5">
      <div
        role="group"
        tabIndex={0}
        aria-label="Tracked prompts, one stripe each, darker where AI names you more often. Use the left and right arrow keys to read each prompt."
        onKeyDown={onKeyDown}
        onPointerLeave={() => onActive(null)}
        onBlur={() => onActive(null)}
        className="flex overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cat-ink-3)]"
        style={{ height: BAND_HEIGHT, backgroundColor: STRENGTH_COLOR.missing }}
      >
        {ordered.map(entry => (
          <Slot
            key={entry.id}
            entry={entry}
            dimmed={active !== null && active !== entry.id}
            onEnter={() => onActive(entry.id)}
          />
        ))}
      </div>
      <div aria-live="polite" className="min-h-[18px]">
        {reading ? <Readout entry={reading} /> : <Legend />}
      </div>
    </div>
  )
}
