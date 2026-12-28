'use client'

import {
  bubbles,
  MAP,
  mapMax,
  type Bubble,
} from '@/features/catalyst/components/competitors/detail/positioning'
import { drawDelay } from '@/features/catalyst/draw'
import { useElementSize } from '@/hooks/useElementSize'
import type { CompetitorCompare } from '@/lib/api/competitor-analysis'

interface FrameProps {
  width: number
  max: number
}

/** The numbers along both axes. */
function Scales({ width, max }: FrameProps): JSX.Element {
  const right = width - MAP.right
  const bottom = MAP.height - MAP.bottom
  return (
    <>
      {[0, 50, 100].map(v => (
        <text
          key={v}
          x={MAP.left - 7}
          y={bottom - (v / 100) * (bottom - MAP.top) + 4}
          textAnchor="end"
        >
          {v}%
        </text>
      ))}
      {[0, 0.5, 1].map(part => (
        <text
          key={part}
          x={MAP.left + part * (right - MAP.left)}
          y={bottom + 17}
          textAnchor={part === 1 ? 'end' : 'middle'}
        >
          {part * max}%
        </text>
      ))}
    </>
  )
}

function Frame({ width, max }: FrameProps): JSX.Element {
  const right = width - MAP.right
  const bottom = MAP.height - MAP.bottom
  const midX = (MAP.left + right) / 2
  const midY = (MAP.top + bottom) / 2
  return (
    <g fontSize={11.5} fill="var(--cat-ink-3)">
      <rect
        x={MAP.left}
        y={MAP.top}
        width={right - MAP.left}
        height={bottom - MAP.top}
        fill="none"
        stroke="var(--cat-grid)"
      />
      <line x1={midX} x2={midX} y1={MAP.top} y2={bottom} stroke="var(--cat-grid)" />
      <line x1={MAP.left} x2={right} y1={midY} y2={midY} stroke="var(--cat-grid)" />
      <Scales width={width} max={max} />
      <text x={midX} y={MAP.height - 5} textAnchor="middle">
        Share of brand citations
      </text>
      <text transform={`translate(11 ${midY}) rotate(-90)`} textAnchor="middle">
        AI visibility
      </text>
    </g>
  )
}

/** Names are drawn after every bubble, so none is covered. */
function Bubbles({ brands }: { brands: Bubble[] }): JSX.Element {
  return (
    <>
      {brands.map((b, i) => (
        <circle
          key={b.name}
          className="cat-pop"
          style={drawDelay(i * 80)}
          cx={b.x}
          cy={b.y}
          r={b.r}
          fill={b.color}
          stroke="var(--cat-card)"
          strokeWidth={2}
        >
          <title>{b.title}</title>
        </circle>
      ))}
      {brands.map(b => (
        <text
          key={b.name}
          x={b.label.x}
          y={b.label.y}
          textAnchor={b.label.end ? 'end' : 'start'}
          fontSize={11.5}
          fontWeight={600}
          fill="var(--cat-ink)"
          stroke="var(--cat-card)"
          strokeWidth={3}
          paintOrder="stroke"
        >
          {b.name}
        </text>
      ))}
    </>
  )
}

/** Every tracked brand by how often AI names it and how often it links to it. */
export function PositioningMap({ data }: { data: CompetitorCompare }): JSX.Element {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const width = size.width || 400
  const max = mapMax(data.brands.map(b => b.citation_share ?? 0))
  const brands = bubbles(data, width, max)
  return (
    <div ref={ref}>
      <svg
        width={width}
        height={MAP.height}
        role="img"
        aria-label={brands.map(b => b.title).join('. ')}
        className="block max-w-full"
      >
        <Frame width={width} max={max} />
        <Bubbles brands={brands} />
      </svg>
    </div>
  )
}
