import type { Funnel } from '@/lib/api/content-studio'

const STAGES: { key: keyof Funnel; label: string }[] = [
  { key: 'awareness', label: 'Awareness' },
  { key: 'evaluation', label: 'Evaluation' },
  { key: 'decision', label: 'Decision' },
]

interface KeywordRowProps {
  keyword: string
  volume: number | null
  difficulty: number | null
  funnel: Funnel
}

function Stat({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="flex flex-col">
      <span className="text-[11px] font-medium tracking-wide text-[var(--cat-ink-3)] uppercase">
        {label}
      </span>
      <span className="text-[14px] font-semibold text-[var(--cat-ink)] tabular-nums">{value}</span>
    </div>
  )
}

/** Keyword, monthly searches, difficulty and the buyer-stage split. */
export function KeywordRow({ keyword, volume, difficulty, funnel }: KeywordRowProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-3 rounded-xl border border-[var(--cat-border)] px-4 py-3">
      <Stat label="Keyword" value={keyword || '—'} />
      <Stat label="Monthly searches" value={volume === null ? '—' : volume.toLocaleString()} />
      <Stat label="Difficulty" value={difficulty === null ? '—' : `${difficulty}/100`} />
      {STAGES.map(s => (
        <Stat
          key={s.key}
          label={s.label}
          value={funnel[s.key] === undefined ? '—' : `${funnel[s.key]}%`}
        />
      ))}
    </div>
  )
}
