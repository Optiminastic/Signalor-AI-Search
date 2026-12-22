import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { spreadLabels } from '@/features/catalyst/components/overview/line-labels'
import {
  barCenter,
  PAD_TOP,
  yOfValue,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

const LABEL_HEIGHT = 24
/** Room between two stacked labels. */
const LABEL_GAP = LABEL_HEIGHT + 3
const LOGO = 16
/** Space between the hover guide and the labels. */
const OFFSET = 10
/** Past this share of the width the labels sit left of the guide instead. */
const FLIP_AT = 0.62

interface LineMarkersProps {
  series: PlayerSeries[]
  frame: Frame
  index: number
  /** The analysis date, for screen readers. */
  date: string
}

function format(value: number | undefined): string {
  if (value === undefined) return '-'
  return `${value < 10 ? value.toFixed(1).replace(/\.0$/, '') : Math.round(value)}%`
}

/**
 * Each brand's logo and value pinned on its own line at the hovered analysis,
 * nudged apart where lines run close. Drawn in HTML over the chart so logos
 * can fall back to a monogram.
 */
export function LineMarkers({ series, frame, index, date }: LineMarkersProps): JSX.Element {
  const x = barCenter(index, frame)
  const flip = x > frame.width * FLIP_AT
  const ys = spreadLabels(
    series.map(s => yOfValue(s.points[index] ?? 0, frame)),
    LABEL_GAP,
    { top: PAD_TOP + LABEL_HEIGHT / 2, bottom: yOfValue(0, frame) - LABEL_HEIGHT / 2 },
  )
  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-0">
      <p className="sr-only">
        {date}: {series.map(s => `${s.label} ${format(s.points[index])}`).join(', ')}
      </p>
      {series.map((s, i) => (
        <div
          key={s.key}
          aria-hidden
          className="absolute flex items-center gap-1.5 rounded-full border bg-[var(--cat-card)] py-[3px] pr-2 pl-[3px] text-[12px] font-semibold text-[var(--cat-ink)] tabular-nums shadow-sm"
          style={{
            left: x,
            top: (ys[i] ?? 0) - LABEL_HEIGHT / 2,
            height: LABEL_HEIGHT,
            borderColor: s.color,
            transform: flip ? `translateX(calc(-100% - ${OFFSET}px))` : `translateX(${OFFSET}px)`,
          }}
        >
          <BrandFavicon domain={s.domain} name={s.label} color={s.color} size={LOGO} />
          {format(s.points[index])}
        </div>
      ))}
    </div>
  )
}
