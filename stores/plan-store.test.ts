import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import * as api from '@/lib/api/plan'
import { usePlanStore } from '@/stores/usePlanStore'

vi.mock('@/lib/api/plan', () => ({
  getPlan: vi.fn(),
  sharePlanDeliverable: vi.fn().mockResolvedValue(undefined),
  verifyPlanDeliverable: vi.fn().mockResolvedValue(undefined),
}))

const NOW = '2026-11-27T10:00:00.000Z'
const get = (id: string) => usePlanStore.getState().deliverables.find(d => d.id === id)

describe('usePlanStore', () => {
  beforeEach(() => usePlanStore.getState().replaceAll(SAMPLE_DELIVERABLES))

  it('adds a deliverable as ready to share, with no dates', () => {
    usePlanStore.getState().add({ title: '  New schema  ', pillar: 'schema', owner: 'agency' })
    const added = usePlanStore.getState().deliverables.at(-1)
    expect(added).toMatchObject({ title: 'New schema', status: 'ready_to_share', sharedAt: null })
  })

  it('shares once: stamps the date and waits on the client; repeating keeps the first date', () => {
    usePlanStore.getState().share('sample-5', NOW)
    expect(get('sample-5')).toMatchObject({ sharedAt: NOW, status: 'awaiting_client' })
    usePlanStore.getState().share('sample-5', '2026-12-01T00:00:00.000Z')
    expect(get('sample-5')?.sharedAt).toBe(NOW)
  })

  it('verify runs the real live-site check through the API, then reloads the plan', async () => {
    const live = { ...SAMPLE_DELIVERABLES[1], liveAt: NOW, status: 'live_tracking' as const }
    vi.mocked(api.getPlan).mockResolvedValue([live])
    usePlanStore.getState().load('run-slug', SAMPLE_DELIVERABLES)
    usePlanStore.getState().verify(SAMPLE_DELIVERABLES[1].id)
    expect(get(SAMPLE_DELIVERABLES[1].id)?.liveAt).toBeNull() // never marked live before the check
    await vi.waitFor(() => expect(get(SAMPLE_DELIVERABLES[1].id)?.liveAt).toBe(NOW))
    expect(api.verifyPlanDeliverable).toHaveBeenCalledWith('run-slug', SAMPLE_DELIVERABLES[1].id)
  })

  it('share calls the API for the loaded brand', () => {
    usePlanStore.getState().load('run-slug', SAMPLE_DELIVERABLES)
    usePlanStore.getState().share('sample-5', NOW)
    expect(api.sharePlanDeliverable).toHaveBeenCalledWith('run-slug', 'sample-5')
  })

  it('adds imported rows, waiting on the client when they were already shared', () => {
    usePlanStore.getState().addMany([
      { title: 'Imported shared', pillar: 'content', owner: 'agency', sharedAt: NOW },
      { title: 'Imported new', pillar: 'schema', owner: 'client_dev', sharedAt: null },
    ])
    const [a, b] = usePlanStore.getState().deliverables.slice(-2)
    expect(a).toMatchObject({ title: 'Imported shared', status: 'awaiting_client', sharedAt: NOW })
    expect(b).toMatchObject({ title: 'Imported new', status: 'ready_to_share' })
  })
})
