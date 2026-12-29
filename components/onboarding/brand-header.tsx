import { AlertTriangle, Check } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { BrandLogo } from './brand-logo'
import { sourcesLabel, type ProfileSources } from './profile-fields'

interface BrandHeaderProps {
  name: string
  /** The brand's website as entered, e.g. "signalor.ai". */
  site: string
  sources: ProfileSources
  filled: number
  total: number
}

function CompletenessMeter({
  filled,
  total,
}: Pick<BrandHeaderProps, 'filled' | 'total'>): JSX.Element {
  return (
    <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
      <div className="flex items-center gap-[2px]" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              'h-3.5 w-[3px] rounded-[1px]',
              i < filled ? 'bg-primary' : 'bg-neutral-200',
            )}
          />
        ))}
      </div>
      <p className="text-[11px] text-neutral-500 tabular-nums">
        <span className="text-foreground font-medium">{filled}</span> of {total} filled
      </p>
    </div>
  )
}

function SourcesPill({ sources }: Pick<BrandHeaderProps, 'sources'>): JSX.Element {
  const { text, siteRead } = sourcesLabel(sources)
  const title = sources.urls.join('\n') || undefined
  if (!siteRead) {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
      >
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden />
        {text}
      </span>
    )
  }
  return (
    <span
      title={title}
      className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-600"
    >
      <Check className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden />
      {text}
    </span>
  )
}

/** The brand at the top of the profile step: logo, name, site and how much of the profile is filled. */
export function BrandHeader({ name, site, sources, filled, total }: BrandHeaderProps): JSX.Element {
  const readable = sources.urls.length > 0
  return (
    <header className="flex items-center gap-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
      <BrandLogo site={site} name={name || site} size="lg" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="text-foreground truncate text-[17px] leading-tight font-semibold tracking-tight">
            {name || site}
          </h2>
          <SourcesPill sources={sources} />
        </div>
        <p className="truncate text-xs text-neutral-500">{site}</p>
        <p className="text-[11px] leading-snug text-neutral-400">
          {readable
            ? "Written only from these sources. Anything we couldn't find is left empty."
            : 'Fill it in: prompts and every analysis use it.'}
        </p>
      </div>
      <CompletenessMeter filled={filled} total={total} />
    </header>
  )
}
