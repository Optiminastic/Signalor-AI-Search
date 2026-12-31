import type { LiveJob } from '@/lib/api/run-progress'
import { Check } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { JOB_LABEL, type JobKey } from './live-jobs'

const STATE_TEXT: Record<LiveJob['state'], string> = {
  waiting: 'waiting',
  running: 'in progress',
  done: 'done',
  failed: "couldn't be checked",
}

function StateDot({ job }: { job: LiveJob }): JSX.Element {
  if (job.state === 'done') {
    return (
      <span className="grid size-[17px] shrink-0 place-items-center rounded-full bg-emerald-700 text-white">
        <Check className="size-2.5" strokeWidth={4} />
      </span>
    )
  }
  if (job.state === 'running') {
    const turn = `${Math.round(job.fraction * 100)}%`
    return (
      <span
        className="size-[17px] shrink-0 rounded-full [mask-image:radial-gradient(transparent_5px,#000_5.6px)]"
        style={{ background: `conic-gradient(#e04a3d ${turn}, #f3cfc9 0)` }}
      />
    )
  }
  return (
    <span className="grid size-[17px] shrink-0 place-items-center rounded-full border-2 border-neutral-300">
      {job.state === 'failed' && <span className="h-0.5 w-2 rounded-full bg-neutral-400" />}
    </span>
  )
}

/** Every part of the analysis and how far it is; the one in the picture is red. */
export function JobList({ jobs, now }: { jobs: LiveJob[]; now?: JobKey }): JSX.Element {
  return (
    <ul className="grid grid-cols-2 gap-x-5 max-[350px]:grid-cols-[1fr_auto]">
      {jobs.map(job => (
        <li
          key={job.key}
          className={cn(
            'flex h-8 items-center gap-2.5 text-[14px] text-neutral-500',
            job.state === 'running' && 'text-foreground font-medium',
            job.state === 'running' && job.key === now && 'text-primary-ink',
          )}
        >
          <StateDot job={job} />
          <span className="truncate">{JOB_LABEL[job.key]}</span>
          <span className="sr-only">, {STATE_TEXT[job.state]}</span>
        </li>
      ))}
    </ul>
  )
}
