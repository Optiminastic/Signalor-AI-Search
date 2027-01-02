import type { LiveJob } from '@/lib/api/run-progress'

export type JobKey = LiveJob['key']

export const JOB_LABEL: Record<JobKey, string> = {
  pages: 'Pages',
  links: 'Links and images',
  speed: 'Speed',
  access: 'AI access',
  answers: 'AI answers',
  report: 'Your report',
}

/** Where the one-after-another analysis is, by percent: [part, starts, ends]. */
const ONE_BY_ONE: [JobKey, number, number][] = [
  ['pages', 0, 14],
  ['access', 14, 25],
  ['answers', 25, 80],
  ['report', 80, 100],
]
const COUNT = /\((\d+)\/(\d+)\)/

/**
 * The parts of the analysis. Normally the backend says what each one is doing. When it can't, the
 * analysis is the older kind that works through its parts in order, so its percentage tells.
 */
export function jobsToShow(jobs: LiveJob[], progress: number, phase: string): LiveJob[] {
  if (jobs.length > 0) return jobs
  const count = COUNT.exec(phase)
  return ONE_BY_ONE.map(([key, from, to]) => {
    const running = progress >= from && progress < to
    const counted = running && key === 'answers' && count
    return {
      key,
      state: progress >= to ? 'done' : running ? 'running' : 'waiting',
      fraction: Math.min(1, Math.max(0, (progress - from) / (to - from))),
      done: counted ? Number(count[1]) : null,
      total: counted ? Number(count[2]) : null,
    }
  })
}

/** Once the run is complete, every part that didn't fail is done, whatever the last reading said. */
export function finishJobs(jobs: LiveJob[]): LiveJob[] {
  return jobs.map(job => (job.state === 'failed' ? job : { ...job, state: 'done', fraction: 1 }))
}
