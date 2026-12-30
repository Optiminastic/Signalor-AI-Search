import { PixelMark } from '@/components/affect-ui/pixel-mark'
import { cn } from '@/lib/utils'

import type { RunningJob } from './needs-you-data'

const TICKS = 24

/** One of the Agent's jobs under way, with how far it has got. */
export function RunningCard({ job }: { job: RunningJob }): JSX.Element {
  const filled = Math.round((job.done / job.total) * TICKS)
  return (
    <article className="bg-card border-border rounded-xl border p-3.5">
      <p className="text-foreground flex items-center gap-2 text-[13.5px] font-medium">
        <span className="text-primary">
          <PixelMark pattern={job.mark} busy />
        </span>
        {job.agent}
      </p>
      <p className="text-muted-foreground mt-1 text-[13px] leading-snug">{job.doing}</p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span aria-hidden className="flex gap-[2px]">
          {Array.from({ length: TICKS }, (_, index) => (
            <span
              key={index}
              className={cn(
                'h-3 w-[3px] rounded-[1px]',
                index < filled ? 'bg-primary' : 'bg-foreground/12',
              )}
            />
          ))}
        </span>
        <span className="text-muted-foreground text-[12px] whitespace-nowrap tabular-nums">
          {job.done} of {job.total} {job.unit}
        </span>
      </div>
    </article>
  )
}
