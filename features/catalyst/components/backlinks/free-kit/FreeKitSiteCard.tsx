import type { KitSite } from '@/features/catalyst/components/backlinks/free-kit/free-kit-data'
import {
  doneCount,
  isSiteDone,
  tickKey,
  type KitTicks,
} from '@/features/catalyst/components/backlinks/free-kit/free-kit-progress'
import { ExternalLink } from '@/lib/icons'

interface FreeKitSiteCardProps {
  site: KitSite
  ticks: KitTicks
  onToggle: (key: string) => void
}

function StepRow({
  site,
  step,
  ticks,
  onToggle,
}: FreeKitSiteCardProps & { step: number }): JSX.Element {
  const key = tickKey(site.id, step)
  return (
    <li>
      <label className="flex cursor-pointer items-start gap-2.5 py-1 text-[13px] text-[var(--cat-ink-2)]">
        <input
          type="checkbox"
          checked={ticks.has(key)}
          onChange={() => onToggle(key)}
          className="mt-0.5 size-3.5 shrink-0 accent-[var(--cat-ink)]"
        />
        <span className={ticks.has(key) ? 'line-through opacity-60' : undefined}>
          {site.steps[step]}
        </span>
      </label>
    </li>
  )
}

/** One profile to claim: what it is, why it helps, and a checklist you tick off yourself. */
export function FreeKitSiteCard({ site, ticks, onToggle }: FreeKitSiteCardProps): JSX.Element {
  const done = doneCount(site, ticks)
  return (
    <li className="cat-card-edge flex flex-col gap-2 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-[var(--cat-ink)]">{site.name}</h3>
          <p className="text-[12px] text-[var(--cat-ink-3)]">{site.kind}</p>
        </div>
        <span className="shrink-0 text-[12px] font-medium text-[var(--cat-ink-2)] tabular-nums">
          {isSiteDone(site, ticks) ? 'Done' : `${String(done)} of ${String(site.steps.length)}`}
        </span>
      </div>
      <p className="text-[13px] text-[var(--cat-ink-2)]">{site.why}</p>
      <ul className="border-t border-[var(--cat-border-soft)] pt-2">
        {site.steps.map((text, step) => (
          <StepRow key={text} site={site} step={step} ticks={ticks} onToggle={onToggle} />
        ))}
      </ul>
      <a
        href={site.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--cat-ink)] underline-offset-2 hover:underline"
      >
        Open {site.name}
        <ExternalLink size={12} aria-hidden />
      </a>
    </li>
  )
}
