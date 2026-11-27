import { create } from 'zustand'

import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import type { Deliverable, Owner, Pillar } from '@/features/catalyst/plan/plan-types'

export interface NewDeliverable {
  title: string
  pillar: Pillar
  owner: Owner
}

interface PlanState {
  deliverables: Deliverable[]
  add: (input: NewDeliverable) => void
  /** Hand it to the client: stamps the shared date once. */
  share: (id: string, now?: string) => void
  /** Confirm it's live (the crawler check, simulated for now): stamps the live date once. */
  verify: (id: string, now?: string) => void
  /** Replace the list (import). */
  replaceAll: (deliverables: Deliverable[]) => void
}

/**
 * The Plan tab's deliverables. Runs on sample data in the browser until the plan API
 * exists; every screen reads and writes through here, so swapping in the API later
 * leaves the components unchanged.
 */
export const usePlanStore = create<PlanState>()(set => ({
  deliverables: SAMPLE_DELIVERABLES,
  add: ({ title, pillar, owner }) =>
    set(s => ({
      deliverables: [
        ...s.deliverables,
        {
          id: `local-${Date.now()}`,
          title: title.trim(),
          pillar,
          owner,
          status: 'ready_to_share',
          sharedAt: null,
          liveAt: null,
          impactPoints: null,
          agencyResponsibility: '',
          clientResponsibility: '',
        },
      ],
    })),
  share: (id, now = new Date().toISOString()) =>
    set(s => ({
      deliverables: s.deliverables.map(d =>
        d.id === id && !d.sharedAt ? { ...d, sharedAt: now, status: 'awaiting_client' } : d,
      ),
    })),
  verify: (id, now = new Date().toISOString()) =>
    set(s => ({
      deliverables: s.deliverables.map(d =>
        d.id === id && d.sharedAt && !d.liveAt ? { ...d, liveAt: now, status: 'live_tracking' } : d,
      ),
    })),
  replaceAll: deliverables => set({ deliverables }),
}))
