import { create } from 'zustand'

import type { ImportRow } from '@/features/catalyst/plan/plan-csv'
import { SAMPLE_DELIVERABLES, SAMPLE_SOW } from '@/features/catalyst/plan/plan-sample'
import type { SowQuota } from '@/features/catalyst/plan/plan-sow'
import type { Deliverable, Owner, Pillar } from '@/features/catalyst/plan/plan-types'

export interface NewDeliverable {
  title: string
  pillar: Pillar
  owner: Owner
}

interface PlanState {
  deliverables: Deliverable[]
  /** The SOW quotas per pillar (SOW & Governance tab). */
  sow: SowQuota[]
  add: (input: NewDeliverable) => void
  /** Hand it to the client: stamps the shared date once. */
  share: (id: string, now?: string) => void
  /** Confirm it's live (the crawler check, simulated for now): stamps the live date once. */
  verify: (id: string, now?: string) => void
  /** Add imported rows: shared ones wait on the client, the rest are ready to share. */
  addMany: (rows: ImportRow[]) => void
  /** Replace the list. */
  replaceAll: (deliverables: Deliverable[]) => void
}

let nextId = 0

/** A new deliverable: shared ones wait on the client, the rest are ready to share. */
function fresh(input: NewDeliverable, sharedAt: string | null): Deliverable {
  nextId += 1
  return {
    id: `local-${Date.now()}-${nextId}`,
    title: input.title.trim(),
    pillar: input.pillar,
    owner: input.owner,
    status: sharedAt ? 'awaiting_client' : 'ready_to_share',
    sharedAt,
    liveAt: null,
    impactPoints: null,
    agencyResponsibility: '',
    clientResponsibility: '',
  }
}

/**
 * The Plan tab's deliverables. Runs on sample data in the browser until the plan API
 * exists; every screen reads and writes through here, so swapping in the API later
 * leaves the components unchanged.
 */
export const usePlanStore = create<PlanState>()(set => ({
  deliverables: SAMPLE_DELIVERABLES,
  sow: SAMPLE_SOW,
  add: input => set(s => ({ deliverables: [...s.deliverables, fresh(input, null)] })),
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
  addMany: rows =>
    set(s => ({ deliverables: [...s.deliverables, ...rows.map(r => fresh(r, r.sharedAt))] })),
  replaceAll: deliverables => set({ deliverables }),
}))
