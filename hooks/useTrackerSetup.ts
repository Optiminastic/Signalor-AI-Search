'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import {
  getGithubStatus,
  latestJobForFinding,
  requestGithubFix,
  type GithubJob,
} from '@/lib/api/github'
import { getTrackerSettings, TRACKING_FIX_CODE, type TrackerSettings } from '@/lib/api/signals'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const WAITING_POLL_MS = 30000

const DEMO_SETTINGS: TrackerSettings = {
  site_key: 'demo-key-123',
  script_tag:
    '<script defer src="https://api.signalor.ai/api/signals/s.js" data-site="demo-key-123"></script>',
  domains: ['brand.co.uk'],
  active: true,
  receiving: false,
  first_event_at: null,
  last_event_at: null,
  server_token: 'demo-server-token.abc123',
  server_collect_url: 'https://api.signalor.ai/api/signals/server/collect/',
  server_pageviews: false,
}

export interface TrackerSetup {
  settings: TrackerSettings | undefined
  isLoading: boolean
  /** Whether a GitHub repo is connected, so the install can be a pull request. */
  githubConnected: boolean
  /** The connected repo's framework ('nextjs', 'unknown'), or '' when unknown. */
  framework: string
  /** The latest install PR job, if one was requested. */
  installJob: GithubJob | null
  installing: boolean
  installError: string | null
  install: () => void
}

/** The tracker's setup state for the Outcomes tab: snippet, receiving, and one-click install via GitHub. */
export function useTrackerSetup(): TrackerSetup {
  const { slug } = useActiveProject()
  const qc = useQueryClient()
  const settings = useQuery({
    queryKey: ['catalyst', 'tracker-settings', slug ?? ''],
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getTrackerSettings(slug as string),
    refetchInterval: q => (q.state.data?.receiving ? false : WAITING_POLL_MS),
  })
  const github = useQuery({
    queryKey: ['github-run-status', slug],
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getGithubStatus(slug as string),
  })
  const install = useMutation({
    mutationFn: () => requestGithubFix(slug as string, [TRACKING_FIX_CODE]),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['github-run-status', slug] }),
  })
  return {
    settings: DEMO ? DEMO_SETTINGS : settings.data,
    isLoading: !DEMO && settings.isLoading,
    githubConnected: !DEMO && Boolean(github.data?.connected),
    framework: DEMO ? '' : (github.data?.framework ?? ''),
    installJob: latestJobForFinding(github.data?.jobs ?? [], TRACKING_FIX_CODE),
    installing: install.isPending,
    installError: install.error ? 'Could not start the GitHub install. Try again.' : null,
    install: () => install.mutate(),
  }
}
