import type { CSSProperties } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { PointsChange } from '@/features/catalyst/components/overview/PointsChange'
import { GAUGE } from '@/features/catalyst/components/overview/sentiment-gauge'
import { SentimentSkeleton } from '@/features/catalyst/components/overview/skeletons/SentimentSkeleton'
import { engineLabel } from '@/features/catalyst/engine-logos'
import {
  scoreBand,
  TONE_LABEL,
  TONES,
  toneShare,
  type Tone,
  type ToneSplit,
} from '@/features/catalyst/overview-sentiment'
import type { SentimentView } from '@/hooks/useOverviewData'
import { useReveal } from '@/hooks/useReveal'

/** Diverging: green / neutral grey / red, and stripes for a tone we could not read. */
export const TONE_COLOR: Record<Tone, string> = {
  notIdentified: 'repeating-linear-gradient(135deg, #b4b4be 0 2px, var(--cat-hover) 2px 4px)',
  neutral: '#a1a1aa',
  negative: '#dc2626',
  positive: '#16a34a',
}
const HELP =
  'How AI talks about you in the responses that name you. The score runs -100 to 100 (positive 100, neutral 50, not identified 0, negative -100); not identified means the response names you but its tone could not be read.'

interface GaugeProps {
  score: number
  previous: number | null
  /** Answers exist but none names you: a neutral 0, not the red of a negative score. */
  unmentioned: boolean
  /** No answer has a readable tone, so a 0 is grey too. */
  noTone: boolean
}

/** The -100 to 100 score on a half ring (empty at -100, full at 100), coloured by its band, with the change below. */
function Gauge({ score, previous, unmentioned, noTone }: GaugeProps): JSX.Element {
  const stroke = TONE_COLOR[noTone ? 'neutral' : scoreBand(score)]
  return (
    <div className="relative mx-auto shrink-0" style={{ width: GAUGE.width, height: GAUGE.height }}>
      <svg width={GAUGE.width} height={GAUGE.height} aria-hidden>
        <path
          d={GAUGE.arc}
          fill="none"
          stroke="var(--cat-hover)"
          strokeWidth={GAUGE.stroke}
          strokeLinecap="round"
          pathLength={100}
        />
        <path
          d={GAUGE.arc}
          fill="none"
          stroke={stroke}
          className="cat-arc"
          strokeWidth={GAUGE.stroke}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${Math.max(0, Math.min(100, (score + 100) / 2))} 100`}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span className="text-[28px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {Math.round(score)}
        </span>
        <span className="mt-1 text-[11.5px] font-medium tabular-nums">
          {unmentioned ? (
            <span className="text-[var(--cat-ink-3)]">{TONE_LABEL.neutral}</span>
          ) : (
            <PointsChange value={score} previous={previous} />
          )}
        </span>
      </div>
    </div>
  )
}

/**
 * Each tone as a share of the answers that name you: one line, or two centred rows when
 * the card is too narrow for the four names.
 */
function ToneStats({ split }: { split: ToneSplit }): JSX.Element {
  return (
    <dl className="grid grid-cols-2 gap-x-2 gap-y-3 border-t border-[var(--cat-card-border)] pt-3 text-center @min-[256px]:flex @min-[256px]:justify-between">
      {TONES.map(tone => (
        <div key={tone} className="flex min-w-0 flex-col">
          <dt className="order-2 mt-1.5 text-[11.5px] whitespace-nowrap text-[var(--cat-ink-2)]">
            {TONE_LABEL[tone]}
          </dt>
          <dd className="order-1 flex items-center justify-center gap-1.5 text-[17px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: TONE_COLOR[tone] }}
            />
            {toneShare(split, tone)}%
          </dd>
          <dd className="order-3 mt-0.5 text-[11px] whitespace-nowrap text-[var(--cat-ink-3)] tabular-nums">
            {split[tone]} {split[tone] === 1 ? 'response' : 'responses'}
          </dd>
        </div>
      ))}
    </dl>
  )
}

interface EngineToneProps {
  engine: string
  split: ToneSplit
  /** Its row, so the bars fill one after another. */
  index: number
}

/** One engine's tone as a thin split bar. */
function EngineTone({ engine, split, index }: EngineToneProps): JSX.Element {
  return (
    <li className="flex items-center gap-2.5 text-[12px]">
      <EngineLogo name={engine} size={14} />
      <span className="w-[72px] shrink-0 truncate text-[var(--cat-ink-2)]">
        {engineLabel(engine)}
      </span>
      <span
        style={{ '--cat-delay': `${index * 80}ms` } as CSSProperties}
        className="cat-fill flex h-2 min-w-0 flex-1 gap-[2px] overflow-hidden rounded-full"
        role="img"
        aria-label={`${engineLabel(engine)}: ${TONES.map(t => `${toneShare(split, t)}% ${TONE_LABEL[t]}`).join(', ')}`}
      >
        {TONES.map(tone =>
          split[tone] > 0 ? (
            <span
              key={tone}
              className="h-full"
              style={{ width: `${toneShare(split, tone)}%`, background: TONE_COLOR[tone] }}
            />
          ) : null,
        )}
      </span>
      <span className="w-[36px] shrink-0 text-right font-semibold text-[var(--cat-ink)] tabular-nums">
        {toneShare(split, 'positive')}%
      </span>
    </li>
  )
}

function Heading(): JSX.Element {
  return (
    <h2
      id="overview-sentiment-heading"
      className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
    >
      AI Sentiment
      <InfoTip text={HELP} />
    </h2>
  )
}

/** How AI talks about you: the score, the tone split, and the tone per engine. */
export function SentimentCard({ sentiment }: { sentiment: SentimentView }): JSX.Element {
  const { breakdown, score, previous } = sentiment
  const reveal = useReveal<HTMLElement>('sentiment', !sentiment.isLoading && score !== null)
  const unmentioned = score === 0 && breakdown.overall.total === 0
  const noTone = breakdown.overall.total === breakdown.overall.notIdentified && score === 0
  return (
    <section
      {...reveal}
      aria-labelledby="overview-sentiment-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading />
      <DataState
        isLoading={sentiment.isLoading}
        skeleton={<SentimentSkeleton />}
        isError={sentiment.isError}
        isEmpty={breakdown.overall.total === 0 && score === null}
        emptyTitle="No AI sentiment yet"
        emptyHint="AI sentiment appears once AI names you in a response."
      >
        {score !== null && (
          <Gauge score={score} previous={previous} unmentioned={unmentioned} noTone={noTone} />
        )}
        {unmentioned && (
          <p className="text-center text-[12.5px] text-[var(--cat-ink-3)]">
            No response names you yet, so there is nothing to score.
          </p>
        )}
        <div className="@container">
          <ToneStats split={breakdown.overall} />
        </div>
        <ul className="flex flex-1 flex-col justify-around gap-2.5">
          {breakdown.byEngine.map((e, i) => (
            <EngineTone key={e.engine} engine={e.engine} split={e.split} index={i} />
          ))}
        </ul>
      </DataState>
    </section>
  )
}
