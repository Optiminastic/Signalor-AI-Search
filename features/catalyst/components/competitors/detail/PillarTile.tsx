import { RIVAL_COLOR, YOU_COLOR, type AuditRow } from '@/features/catalyst/competitor-analysis'
import { VersusValue } from '@/features/catalyst/components/competitors/detail/VersusValue'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'

interface PillarTileProps {
  row: AuditRow
  name: string
  onOpen: () => void
}

const show = (score: number | null): string => (score === null ? '–' : String(Math.round(score)))

/** One pillar on both sites, and the check that separates them most. */
export function PillarTile({ row, name, onOpen }: PillarTileProps): JSX.Element {
  return (
    <li className="flex min-w-0 flex-col rounded-xl border border-[var(--cat-card-border)] p-4 text-[12.5px]">
      <h3 className="text-[var(--cat-ink-2)]">{row.label}</h3>
      <div className="mt-2">
        <VersusValue you={show(row.you)} rival={show(row.rival)} name={name} />
      </div>
      <div aria-hidden className="mt-2.5 space-y-1">
        {[
          { score: row.you, color: YOU_COLOR },
          { score: row.rival, color: RIVAL_COLOR },
        ].map(({ score, color }) => (
          <div key={color} className="h-1.5 overflow-hidden rounded-full bg-[var(--cat-track)]">
            <div
              className="cat-fill h-full rounded-full"
              style={{ width: `${score ?? 0}%`, background: color }}
            />
          </div>
        ))}
      </div>
      {row.main && (
        <dl className="mt-3 text-[var(--cat-ink-2)]">
          <dt className="font-medium text-[var(--cat-ink)]">{row.main.label}</dt>
          <dd className="mt-0.5 break-words">You: {row.main.you}</dd>
          <dd className="break-words">
            {name}: {row.main.rival}
          </dd>
        </dl>
      )}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`See all checks for ${row.label}`}
        className={`mt-auto self-start pt-3 ${LINK}`}
      >
        See all checks
      </button>
    </li>
  )
}
