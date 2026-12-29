'use client'

import { useState, type CSSProperties } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { AnswerBar } from '@/features/catalyst/overview-prompts'

const BAR_HEIGHT = 44
/** Room above the bars for the pin's label. */
const PIN_ROOM = 22
/** Answers that didn't name you: a neutral track, so only engine colours carry meaning. */
const MISSED = 'var(--cat-hover)'
/** Past this share the pin's label sits left of the pin, so it never leaves the card. */
const FLIP_AT = 60
/** How long the colours take to run along the bar the first time. */
const SWEEP_MS = 600

interface AnswerProgressProps {
  bars: AnswerBar[]
  /** The engine's colour, matching the engine card. */
  colorOf: (engine: string) => string
}

function Pin({ share }: { share: number }): JSX.Element {
  const pct = Math.round(share * 100)
  return (
    <div
      className="cat-late pointer-events-none absolute top-0 bottom-0"
      style={{ left: `${pct}%` }}
    >
      <span
        className={`absolute -top-0.5 ${pct > FLIP_AT ? 'right-1.5' : 'left-1.5'} text-[11.5px] font-semibold whitespace-nowrap text-[var(--cat-ink)] tabular-nums`}
      >
        {pct}% of responses name you
      </span>
      <span className="absolute bottom-0 w-px bg-[var(--cat-ink)]" style={{ top: 4 }} />
      <span
        className="absolute size-1.5 -translate-x-[2.5px] rounded-full bg-[var(--cat-ink)]"
        style={{ top: 2 }}
      />
    </div>
  )
}

/** Each engine's colour, with how many of its answers named you. */
function Legend({ bars, colorOf }: AnswerProgressProps): JSX.Element {
  const engines = [...new Set(bars.map(b => b.engine))]
  return (
    <ul className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] text-[var(--cat-ink-3)]">
      {engines.map(engine => {
        const mine = bars.filter(b => b.engine === engine)
        return (
          <li key={engine} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2 rounded-[2px]"
              style={{ background: colorOf(engine) }}
            />
            <EngineLogo name={engine} size={12} />
            <span className="text-[var(--cat-ink-2)]">{engineLabel(engine)}</span>
            <span className="tabular-nums">
              {mine.filter(b => b.named).length}/{mine.length}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Readout({ bar }: { bar: AnswerBar }): JSX.Element {
  return (
    <p className="flex min-w-0 gap-1.5 text-[11.5px] text-[var(--cat-ink-2)]">
      <span className="min-w-0 truncate font-medium text-[var(--cat-ink)]">“{bar.prompt}”</span>
      <span className="shrink-0">
        {engineLabel(bar.engine)} {bar.named ? 'named you' : 'did not name you'}
      </span>
    </p>
  )
}

/**
 * Every AI answer to your prompts as a thin bar: answers that named you fill from
 * the left in their engine's colour, with a pin at the boundary giving the share.
 */
export function AnswerProgress({ bars, colorOf }: AnswerProgressProps): JSX.Element {
  const [hovered, setHovered] = useState<string | null>(null)
  const named = bars.filter(b => b.named).length
  const reading = bars.find(b => b.key === hovered)
  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative"
        style={{ paddingTop: PIN_ROOM }}
        onPointerLeave={() => setHovered(null)}
      >
        <div className="flex gap-[2px]" style={{ height: BAR_HEIGHT }} aria-hidden>
          {bars.map((bar, i) => (
            <span
              key={bar.key}
              className="cat-tick h-full min-w-px flex-1 rounded-[2px] transition-opacity"
              style={
                {
                  '--cat-delay': `${Math.round((i / bars.length) * SWEEP_MS)}ms`,
                  backgroundColor: bar.named ? colorOf(bar.engine) : MISSED,
                  opacity: hovered !== null && hovered !== bar.key ? 0.45 : 1,
                } as CSSProperties
              }
              onPointerEnter={() => setHovered(bar.key)}
            />
          ))}
        </div>
        {bars.length > 0 && <Pin share={named / bars.length} />}
      </div>
      <p className="sr-only">
        {named} of {bars.length} AI responses to your tracked prompts name you.
      </p>
      <div aria-live="polite" className="min-h-[16px]">
        {reading ? <Readout bar={reading} /> : <Legend bars={bars} colorOf={colorOf} />}
      </div>
    </div>
  )
}
