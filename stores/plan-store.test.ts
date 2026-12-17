import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import * as api from '@/lib/api/plan'
import { usePlanStore } from '@/stores/usePlanStore'

// Node has no localStorage; this stands in so the remembered email can be tested.
const storage = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => void storage.set(key, value),
  removeItem: (key: string) => void storage.delete(key),
})

vi.mock('@/lib/api/plan', () => ({
  getPlan: vi.fn(),
  sharePlanDeliverable: vi.fn().mockResolvedValue(undefined),
  verifyPlanDeliverable: vi.fn().mockResolvedValue(undefined),
  createPlanDeliverables: vi.fn(),
}))

const NOW = '2026-11-27T10:00:00.000Z'
const get = (id: string) => usePlanStore.getState().deliverables.find(d => d.id === id)

describe('usePlanStore', () => {
  beforeEach(() => {
    storage.clear()
    usePlanStore.setState({ slug: null, clientEmail: '' }) // no brand: adds stay local unless a test loads one
    usePlanStore.getState().replaceAll(SAMPLE_DELIVERABLES)
  })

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
    expect(api.sharePlanDeliverable).toHaveBeenCalledWith('run-slug', 'sample-5', '')
  })

  it('share sends the client email so the client is told', () => {
    usePlanStore.getState().load('run-slug', SAMPLE_DELIVERABLES)
    usePlanStore.getState().setClientEmail('client@acme.com')
    usePlanStore.getState().share('sample-5', NOW)
    expect(api.sharePlanDeliverable).toHaveBeenLastCalledWith(
      'run-slug',
      'sample-5',
      'client@acme.com',
    )
  })

  it('share leaves out an email that is not an address', () => {
    usePlanStore.getState().load('run-slug', SAMPLE_DELIVERABLES)
    usePlanStore.getState().setClientEmail('not-an-email')
    usePlanStore.getState().share('sample-5', NOW)
    expect(api.sharePlanDeliverable).toHaveBeenLastCalledWith('run-slug', 'sample-5', '')
  })

  it('remembers the email for the brand and loads it back with the plan', () => {
    usePlanStore.getState().load('run-slug', SAMPLE_DELIVERABLES)
    usePlanStore.getState().setClientEmail('client@acme.com')
    usePlanStore.getState().load('other-brand', SAMPLE_DELIVERABLES)
    expect(usePlanStore.getState().clientEmail).toBe('')
    usePlanStore.getState().load('run-slug', SAMPLE_DELIVERABLES)
    expect(usePlanStore.getState().clientEmail).toBe('client@acme.com')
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

  it('saves added deliverables and swaps the shown row for the saved one', async () => {
    const saved = { ...SAMPLE_DELIVERABLES[0], id: '901', title: 'TECH-02 · AI crawler audit' }
    vi.mocked(api.createPlanDeliverables).mockResolvedValue({ created: [saved], skipped: [] })
    usePlanStore.getState().load('run-slug', [])
    usePlanStore
      .getState()
      .add({ title: 'TECH-02 · AI crawler audit', pillar: 'technical', owner: 'client_dev' })
    expect(usePlanStore.getState().deliverables[0]?.id).toMatch(/^local-/) // shown at once
    await vi.waitFor(() => expect(usePlanStore.getState().deliverables[0]?.id).toBe('901'))
    expect(api.createPlanDeliverables).toHaveBeenCalledWith('run-slug', [
      {
        title: 'TECH-02 · AI crawler audit',
        pillar: 'technical',
        owner: 'client_dev',
        sharedAt: null,
      },
    ])
  })

  it('drops a row the plan already had instead of listing it twice', async () => {
    vi.mocked(api.createPlanDeliverables).mockResolvedValue({ created: [], skipped: ['Dup'] })
    usePlanStore.getState().load('run-slug', [])
    usePlanStore.getState().add({ title: 'Dup', pillar: 'content', owner: 'agency' })
    await vi.waitFor(() => expect(usePlanStore.getState().deliverables).toHaveLength(0))
  })

  it('keeps a saved row even if the plan reloaded before the save finished', async () => {
    const saved = { ...SAMPLE_DELIVERABLES[0], id: '902', title: 'Late' }
    let finish: (v: { created: (typeof saved)[]; skipped: string[] }) => void = () => undefined
    vi.mocked(api.createPlanDeliverables).mockReturnValue(new Promise(r => (finish = r)))
    usePlanStore.getState().load('run-slug', [])
    usePlanStore.getState().add({ title: 'Late', pillar: 'content', owner: 'agency' })
    usePlanStore.getState().load('run-slug', []) // a refetch replaced the list
    finish({ created: [saved], skipped: [] })
    await vi.waitFor(() =>
      expect(usePlanStore.getState().deliverables.map(d => d.id)).toEqual(['902']),
    )
  })
})
