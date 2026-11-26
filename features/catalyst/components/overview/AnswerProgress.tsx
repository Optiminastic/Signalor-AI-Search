'use client'

import { useState } from 'react'

import { engineLabel } from '@/features/catalyst/engine-logos'
import type { AnswerBar } from '@/features/catalyst/overview-prompts'

const BAR_HEIGHT = 44
/** Room above the bars for the pin's label. */
const PIN_ROOM = 22
/** Answers that named you run from light to deep teal; the rest stay pale. */
const NAMED_FROM = [127, 216, 234] as const
const NAMED_TO = [10, 143, 176] as const
const MISSED = '#d6f2f8'
/** Past this share the pin's label sits left of the pin, so it never leaves the card. */
const FLIP_AT = 60

/** The teal for the i-th of `count` named answers, light at the left, deep at the boundary. */
export function namedShade(i: number, count: number): string {
  const t = count > 1 ? i / (count - 1) : 1
  const mix = NAMED_FROM.map((from, c) => Math.round(from + ((NAMED_TO[c] ?? from) - from) * t))
  return `rgb(${mix.join(',')})`
}

function Pin({ share }: { share: number }): JSX.Element {
  const pct = Math.round(share * 100)
  return (
    <div className="pointer-events-none absolute top-0 bottom-0" style={{ left: `${pct}%` }}>
      <span
        className={`absolute -top-0.5 ${pct > FLIP_AT ? 'right-1.5' : 'left-1.5'} text-[11.5px] font-semibold whitespace-nowrap text-[#0a8fb0] tabular-nums dark:text-[#3cc3e0]`}
      >
        {pct}% of answers name you
      </span>
      <span className="absolute bottom-0 w-px bg-[#0a8fb0] dark:bg-[#3cc3e0]" style={{ top: 4 }} />
      <span
        className="absolute size-1.5 -translate-x-[2.5px] rounded-full bg-[#0a8fb0] dark:bg-[#3cc3e0]"
        style={{ top: 2 }}
      />
    </div>
  )
}

function Readout({ bar }: { bar: AnswerBar | undefined }): JSX.Element {
  if (!bar) {
    return (
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">
        Each bar is one AI answer to a tracked prompt. Hover to read one.
      </p>
    )
  }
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
 * Every AI answer to your prompts as a thin bar: the ones that named you fill from
 * the left in teal, with a pin at the boundary giving the share.
 */
export function AnswerProgress({ bars }: { bars: AnswerBar[] }): JSX.Element {
  const [hovered, setHovered] = useState<string | null>(null)
  const named = bars.filter(b => b.named).length
  const share = bars.length ? named / bars.length : 0
  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="relative"
        style={{ paddingTop: PIN_ROOM }}
        onPointerLeave={() => setHovered(null)}
      >
        <div className="flex gap-[2px]" style={{ height: BAR_HEIGHT }} aria-hidden>
          {bars.map((bar, i) => (
            <span
              key={bar.key}
              className="h-full min-w-px flex-1 rounded-[2px] transition-opacity"
              style={{
                backgroundColor: bar.named ? namedShade(i, named) : MISSED,
                opacity: hovered !== null && hovered !== bar.key ? 0.5 : 1,
              }}
              onPointerEnter={() => setHovered(bar.key)}
            />
          ))}
        </div>
        {bars.length > 0 && <Pin share={share} />}
      </div>
      <p className="sr-only">
        {named} of {bars.length} AI answers to your tracked prompts name you.
      </p>
      <div aria-live="polite" className="min-h-[16px]">
        <Readout bar={bars.find(b => b.key === hovered)} />
      </div>
    </div>
  )
}
