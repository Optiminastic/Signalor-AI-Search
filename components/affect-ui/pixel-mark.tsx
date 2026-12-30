// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.
// Changed: pulled out of the agent components so they share one mark.

/** Nine cells, row by row: "#" is lit, anything else is empty. */
export type PixelPattern = string

export interface PixelMarkProps {
  pattern: PixelPattern
  /** Cells twinkle while the agent works */
  busy?: boolean
}

const COLUMNS = 3
const CELL_DELAY_MS = 120

/** An agent's 3 x 3 pixel face. It takes the text colour around it. */
export function PixelMark({ pattern, busy = false }: PixelMarkProps): JSX.Element {
  return (
    <span className="ui-pxm" data-busy={busy ? '' : undefined} aria-hidden="true">
      <style href="ui-pixel-mark" precedence="default">
        {css}
      </style>
      {[...pattern].map((cell, index) => {
        const wave = Math.floor(index / COLUMNS) + (index % COLUMNS)
        return (
          <i
            key={index}
            data-on={cell === '#' ? '' : undefined}
            style={{ animationDelay: `${wave * CELL_DELAY_MS}ms` }}
          />
        )
      })}
    </span>
  )
}

const css = `
.ui-pxm { display: grid; flex: 0 0 auto; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
.ui-pxm > i { border-radius: 0.75px; background: currentcolor; opacity: 0.14; }
.ui-pxm > i[data-on] { opacity: 1; }
.ui-pxm[data-busy] > i[data-on] { animation: ui-pxm-twinkle 1200ms ease-in-out infinite; }
@keyframes ui-pxm-twinkle {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}
@media (prefers-reduced-motion: reduce) {
  .ui-pxm[data-busy] > i[data-on] { animation: none; }
}
`
