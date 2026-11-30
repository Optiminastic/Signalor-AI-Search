import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { TrackerInstall } from '@/features/catalyst/components/outcomes/TrackerInstall'
import type { TrackerSetup } from '@/hooks/useTrackerSetup'
import type { GithubJob } from '@/lib/api/github'

const noop = (): void => undefined
const setup = (over: Partial<TrackerSetup> = {}): TrackerSetup => ({
  settings: undefined,
  isLoading: false,
  githubConnected: true,
  framework: '',
  installJob: null,
  installing: false,
  installError: null,
  install: noop,
  ...over,
})
const job = (over: Partial<GithubJob>): GithubJob => ({
  id: 1,
  status: 'open',
  finding_codes: ['signals_tracking_missing'],
  recommendation_id: null,
  pr_number: 42,
  pr_url: 'https://github.com/acme/site/pull/42',
  files_changed: [],
  reasoning: '',
  error_message: '',
  score_before: null,
  score_after: null,
  created_at: '2026-11-30T00:00:00Z',
  updated_at: '2026-11-30T00:00:00Z',
  ...over,
})
const html = (s: TrackerSetup): string => renderToStaticMarkup(<TrackerInstall setup={s} />)

describe('TrackerInstall', () => {
  it('offers the one-click install when GitHub is connected', () => {
    expect(html(setup())).toContain('Install with GitHub')
  })

  it('explains how to get it when GitHub is not connected', () => {
    expect(html(setup({ githubConnected: false }))).toContain('Connect GitHub')
  })

  it('links the opened pull request', () => {
    const out = html(setup({ installJob: job({}) }))
    expect(out).toContain('Install pull request opened.')
    expect(out).toContain('https://github.com/acme/site/pull/42')
  })

  it('shows progress while the PR is being opened, and the reason when it fails', () => {
    expect(html(setup({ installJob: job({ status: 'running', pr_url: '' }) }))).toContain(
      'Opening pull request…',
    )
    expect(
      html(
        setup({
          installJob: job({
            status: 'failed',
            pr_url: '',
            error_message: 'No repository selected.',
          }),
        }),
      ),
    ).toContain('No repository selected.')
  })
})

describe('setup path', () => {
  it('defaults to Next.js unless the connected repo is something else', async () => {
    const { defaultPath } = await import('@/features/catalyst/components/outcomes/TrackerSetupCard')
    expect(defaultPath('')).toBe('nextjs')
    expect(defaultPath('nextjs')).toBe('nextjs')
    expect(defaultPath('unknown')).toBe('other')
  })
})
