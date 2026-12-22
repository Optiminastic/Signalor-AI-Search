import { create } from 'zustand'

import {
  isClientEmail,
  loadClientEmail,
  saveClientEmail,
} from '@/features/catalyst/plan/client-email'
import type { ImportRow } from '@/features/catalyst/plan/plan-csv'
import type { SowQuota } from '@/features/catalyst/plan/plan-sow'
import type { Deliverable, Owner, Pillar } from '@/features/catalyst/plan/plan-types'
import {
  createPlanDeliverables,
  getPlan,
  sharePlanDeliverable,
  verifyPlanDeliverable,
  type NewPlanDeliverable,
} from '@/lib/api/plan'

export interface NewDeliverable {
  title: string
  pillar: Pillar
  owner: Owner
}

interface PlanState {
  /** The run slug the deliverables were loaded for; Share and Verify go to its API. */
  slug: string | null
  deliverables: Deliverable[]
  /** The SOW quotas per pillar (SOW & Governance tab). */
  sow: SowQuota[]
  /** Who is emailed when a deliverable is shared; remembered per brand. */
  clientEmail: string
  setClientEmail: (email: string) => void
  add: (input: NewDeliverable) => void
  /** Hand it to the client: stamps the shared date once. */
  share: (id: string, now?: string) => void
  /** Re-check it on the live site (the linked Actions); live only when they all pass. */
  verify: (id: string) => void
  /** Add imported rows: shared ones wait on the client, the rest are ready to share. */
  addMany: (rows: ImportRow[]) => void
  /** Replace the list. */
  replaceAll: (deliverables: Deliverable[]) => void
  /** Load the brand's real deliverables (from its Actions). */
  load: (slug: string, deliverables: Deliverable[]) => void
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

const titleKey = (title: string): string => title.trim().toLowerCase()

/**
 * Swap the rows shown at once (local ids) for the saved ones the API returned; rows the
 * plan already had (skipped) are dropped, since their saved copy is already listed. A
 * saved row whose local copy is gone (the plan reloaded meanwhile) is appended.
 */
function settle(list: Deliverable[], localIds: Set<string>, saved: Deliverable[]): Deliverable[] {
  const byTitle = new Map(saved.map(d => [titleKey(d.title), d]))
  const kept = list.flatMap(d => {
    if (!localIds.has(d.id)) return [d]
    const real = byTitle.get(titleKey(d.title))
    return real ? [real] : []
  })
  const shown = new Set(kept.map(d => d.id))
  return [...kept, ...saved.filter(d => !shown.has(d.id))]
}

type SetPlan = (fn: (s: PlanState) => Partial<PlanState>) => void

/** Show new rows at once, then save them; a failed save drops them on the next plan fetch. */
function saveNew(rows: ImportRow[], set: SetPlan, get: () => PlanState): void {
  const local = rows.map(r => fresh(r, r.sharedAt))
  set(s => ({ deliverables: [...s.deliverables, ...local] }))
  const { slug } = get()
  if (!slug) return
  const items: NewPlanDeliverable[] = local.map(d => ({
    title: d.title,
    pillar: d.pillar,
    owner: d.owner,
    sharedAt: d.sharedAt,
  }))
  const ids = new Set(local.map(d => d.id))
  void createPlanDeliverables(slug, items)
    .then(({ created }) => set(s => ({ deliverables: settle(s.deliverables, ids, created) })))
    .catch(() => undefined)
}

/**
 * The Plan tab's deliverables: the brand's real Actions, loaded from the plan API
 * (usePlanPage). Share and Verify update the row at once and call the API; a failed
 * call reloads the real state on the next fetch.
 */
export const usePlanStore = create<PlanState>()((set, get) => ({
  slug: null,
  deliverables: [],
  sow: [], // statement-of-work quotas: not built yet (plan v2), so none are shown
  clientEmail: '',
  setClientEmail: email => {
    set({ clientEmail: email })
    const { slug } = get()
    if (slug && (email === '' || isClientEmail(email))) saveClientEmail(slug, email.trim())
  },
  add: input => get().addMany([{ ...input, sharedAt: null }]),
  share: (id, now = new Date().toISOString()) => {
    set(s => ({
      deliverables: s.deliverables.map(d =>
        d.id === id && !d.sharedAt ? { ...d, sharedAt: now, status: 'awaiting_client' } : d,
      ),
    }))
    const { slug } = get()
    if (!slug) return
    const email = get().clientEmail.trim()
    void sharePlanDeliverable(slug, id, isClientEmail(email) ? email : '').catch(() => undefined)
  },
  verify: id => {
    const { slug } = get()
    if (!slug) return
    void verifyPlanDeliverable(slug, id)
      .then(() => getPlan(slug))
      .then(rows => set({ deliverables: rows }))
      .catch(() => undefined)
  },
  addMany: rows => saveNew(rows, set, get),
  replaceAll: deliverables => set({ deliverables }),
  load: (slug, deliverables) => set({ slug, deliverables, clientEmail: loadClientEmail(slug) }),
}))
