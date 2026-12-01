import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ReanalyzeButton } from '@/features/catalyst/components/overview/ReanalyzeButton'

const state = {
  project: { email: 'o@b.co', activeOrg: { id: 1 } } as {
    email: string | null
    activeOrg: unknown
  },
  analysis: { trigger: vi.fn(), isRunning: false },
  cooldown: { onCooldown: false, label: '', progress: 0 },
}

vi.mock('@/hooks/useActiveProject', () => ({ useActiveProject: () => state.project }))
vi.mock('@/hooks/useNewAnalysis', () => ({ useNewAnalysis: () => state.analysis }))
vi.mock('@/hooks/useAnalysisCooldown', () => ({ useAnalysisCooldown: () => state.cooldown }))

describe('ReanalyzeButton (restored after the redesign removed it)', () => {
  beforeEach(() => {
    state.project = { email: 'o@b.co', activeOrg: { id: 1 } }
    state.analysis = { trigger: vi.fn(), isRunning: false }
    state.cooldown = { onCooldown: false, label: '', progress: 0 }
  })

  it('offers Re-analyze when the brand can be analysed', () => {
    const html = renderToStaticMarkup(<ReanalyzeButton />)
    expect(html).toContain('Re-analyze')
    expect(html).not.toContain('disabled=""')
  })

  it('shows Analyzing… and is disabled while a run is in progress', () => {
    state.analysis.isRunning = true
    const html = renderToStaticMarkup(<ReanalyzeButton />)
    expect(html).toContain('Analyzing…')
    expect(html).toContain('disabled=""')
  })

  it('shows when the next check is due inside the 24h cooldown', () => {
    state.cooldown = { onCooldown: true, label: '6h', progress: 0.75 }
    expect(renderToStaticMarkup(<ReanalyzeButton />)).toContain('Next check in')
  })

  it('is disabled with no signed-in brand', () => {
    state.project = { email: null, activeOrg: null }
    expect(renderToStaticMarkup(<ReanalyzeButton />)).toContain('disabled=""')
  })
})
