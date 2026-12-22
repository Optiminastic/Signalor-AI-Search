import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { TrackerSetup } from '@/hooks/useTrackerSetup'
import type { GithubJob } from '@/lib/api/github'
import { ArrowUpRight } from '@/lib/icons'

const LINK =
  'inline-flex items-center gap-1 font-medium text-[#c13b2f] hover:underline dark:text-[#ef6a5e]'
const NOTE = 'text-[12px] text-[var(--cat-ink-3)]'

const hasPr = (job: GithubJob | null): job is GithubJob =>
  Boolean(job && (job.status === 'open' || job.status === 'merged') && job.pr_url)
const inFlight = (job: GithubJob | null): boolean =>
  job?.status === 'pending' || job?.status === 'running'

function PrLink({ job }: { job: GithubJob }): JSX.Element {
  return (
    <p className="text-[12.5px] text-[var(--cat-ink-2)]">
      {job.status === 'merged' ? 'Install merged.' : 'Install pull request opened.'}{' '}
      <a href={job.pr_url} target="_blank" rel="noreferrer" className={LINK}>
        View PR #{job.pr_number}
        <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden />
      </a>
    </p>
  )
}

function failureText(setup: TrackerSetup): string | null {
  if (setup.installError) return setup.installError
  if (setup.installJob?.status !== 'failed') return null
  return setup.installJob.error_message || 'The install pull request could not be opened.'
}

function InstallButton({ setup }: { setup: TrackerSetup }): JSX.Element {
  const busy = setup.installing || inFlight(setup.installJob)
  const failure = failureText(setup)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <PrimaryButton onClick={setup.install} disabled={busy}>
        {busy ? 'Opening pull request…' : 'Install with GitHub'}
      </PrimaryButton>
      <span className={NOTE}>
        Opens one pull request: this script plus AI-crawler reporting. Nothing changes until you
        merge it.
      </span>
      {failure && (
        <p role="alert" className="w-full text-[12px] text-[#c13b2f] dark:text-[#f87171]">
          {failure}
        </p>
      )}
    </div>
  )
}

/** One-click install through the GitHub Agent, or what to do when that isn't possible. */
export function TrackerInstall({ setup }: { setup: TrackerSetup }): JSX.Element {
  if (hasPr(setup.installJob)) return <PrLink job={setup.installJob} />
  if (!setup.githubConnected) {
    return (
      <p className={NOTE}>
        Connect GitHub (Integrations) and Signalor can add it for you with a pull request, plus
        AI-crawler reporting.
      </p>
    )
  }
  return <InstallButton setup={setup} />
}
