import { Loader2 } from '@/features/site/components/icons'
import { HOME_CARD } from '@/features/site/components/landing/home-styles'
import type { CrawlProgress } from '@/features/site/lib/sitemap/types'
import { cn } from '@/features/site/lib/utils'

function Count({ label, value }: { label: string; value: number }): React.JSX.Element {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="text-foreground mt-0.5 text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

interface CrawlProgressCardProps {
  /** Null while we open the site for the first time. */
  progress: CrawlProgress | null
  onStop: () => void
}

/** Live counts while the crawl runs, with a way to stop and keep what was found. */
export function CrawlProgressCard({ progress, onStop }: CrawlProgressCardProps): React.JSX.Element {
  return (
    <div className={cn(HOME_CARD, 'mx-auto max-w-xl p-5')}>
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="text-foreground flex items-center gap-2 text-sm font-medium">
          <Loader2 className="text-primary-ink h-4 w-4 animate-spin" aria-hidden />
          {progress ? 'Checking your pages' : 'Opening your website'}
        </p>
        {progress && (
          <button
            type="button"
            onClick={onStop}
            className="bg-card text-foreground ring-border hover:bg-muted/60 h-8 shrink-0 rounded-md px-3 text-xs font-semibold shadow-sm ring-1 shadow-black/5 transition-colors"
          >
            Stop and use these
          </button>
        )}
      </div>
      {progress && (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Count label="Checked" value={progress.checked} />
            <Count label="In the sitemap" value={progress.included} />
            <Count label="Left out" value={progress.skipped} />
            <Count label="Still to check" value={progress.waiting} />
          </dl>
          <p className="text-muted-foreground mt-4 truncate font-mono text-xs">
            {progress.current}
          </p>
          {progress.slowed && (
            <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">
              This website asked us to slow down, so this takes a few minutes.
            </p>
          )}
        </>
      )}
    </div>
  )
}
