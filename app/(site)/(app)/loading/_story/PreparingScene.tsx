import type { CSSProperties } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'

/** Engines around the site, with the offset (px) a prompt bubble travels to reach each. */
const ENGINES = [
  { name: 'chatgpt', dx: -120, dy: -38 },
  { name: 'claude', dx: 120, dy: -38 },
  { name: 'gemini', dx: -120, dy: 42 },
  { name: 'perplexity', dx: 120, dy: 42 },
]
const BUBBLE_STAGGER_S = 0.45
const LOGO_SIZE = 22

/** Preparing: prompts written from your site travel out to each AI engine. */
export function PreparingScene(): JSX.Element {
  return (
    <div className="relative h-[150px] w-[320px]">
      <div className="absolute top-1/2 left-1/2 flex h-12 w-24 -translate-x-1/2 -translate-y-1/2 flex-col justify-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5">
        <span className="bg-primary block h-1.5 w-10 rounded-sm" />
        <span className="block h-1.5 w-16 rounded-sm bg-neutral-200" />
        <span className="block h-1.5 w-12 rounded-sm bg-neutral-200" />
      </div>
      {ENGINES.map((e, i) => {
        const vars = {
          '--story-dx': `${e.dx}px`,
          '--story-dy': `${e.dy}px`,
          '--story-delay': `${i * BUBBLE_STAGGER_S}s`,
        } as CSSProperties
        return (
          <div key={e.name}>
            <span
              className="story-bubble bg-primary/80 absolute top-1/2 left-1/2 h-2.5 w-7 rounded-full"
              style={vars}
            />
            <span
              className="absolute top-1/2 left-1/2 grid h-10 w-10 place-items-center rounded-full border border-neutral-200 bg-white"
              style={{ transform: `translate(calc(-50% + ${e.dx}px), calc(-50% + ${e.dy}px))` }}
            >
              <EngineLogo name={e.name} size={LOGO_SIZE} />
            </span>
          </div>
        )
      })}
    </div>
  )
}
