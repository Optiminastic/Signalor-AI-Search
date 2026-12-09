'use client'

import { useEffect, useMemo, useState } from 'react'

import {
  applyEdits,
  pillarCounts,
  visibleActivities,
  type SowActivity,
  type SowEdits,
  type SowFilter,
  type SowTier,
} from '@/features/catalyst/plan/master-sow'
import { MASTER_SOW } from '@/features/catalyst/plan/master-sow-data'
import { useActiveProject } from '@/hooks/useActiveProject'

const STORAGE_PREFIX = 'signalor.masterSow.'
const DEFAULT_FILTER: SowFilter = { pillar: 'all', week: null, includeLocal: true }

interface Saved {
  tier: SowTier
  edits: SowEdits
}

function read(key: string): Saved | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

export interface MasterSow {
  /** Every activity with the edits applied (what is exported). */
  all: SowActivity[]
  /** The activities the filters keep (what the table shows). */
  rows: SowActivity[]
  counts: ReturnType<typeof pillarCounts>
  filter: SowFilter
  setFilter: (next: Partial<SowFilter>) => void
  tier: SowTier
  setTier: (tier: SowTier) => void
  edit: (id: string, field: keyof SowEdits[string], value: string) => void
  edited: boolean
  reset: () => void
}

/**
 * The Master SOW sheet's state. Tier and inline edits are kept per brand in this
 * browser, so the agency's tailoring survives a reload; filters reset each visit.
 */
export function useMasterSow(): MasterSow {
  const { slug } = useActiveProject()
  const key = `${STORAGE_PREFIX}${slug ?? 'none'}`
  const [filter, setFilterState] = useState<SowFilter>(DEFAULT_FILTER)
  const [tier, setTier] = useState<SowTier>('growth')
  const [edits, setEdits] = useState<SowEdits>({})
  // Which brand's saved state is loaded: nothing is saved until it is, so switching
  // brands never writes one brand's edits under another's key.
  const [loaded, setLoaded] = useState<string | null>(null)
  useEffect(() => {
    const saved = read(key)
    setTier(saved?.tier ?? 'growth')
    setEdits(saved?.edits ?? {})
    setLoaded(key)
  }, [key])
  useEffect(() => {
    if (loaded !== key) return
    window.localStorage.setItem(key, JSON.stringify({ tier, edits } satisfies Saved))
  }, [loaded, key, tier, edits])
  const all = useMemo(() => applyEdits(MASTER_SOW, edits), [edits])
  return {
    all,
    rows: visibleActivities(all, filter),
    counts: pillarCounts(all, filter.includeLocal),
    filter,
    setFilter: next => setFilterState(f => ({ ...f, ...next })),
    tier,
    setTier,
    edit: (id, field, value) => setEdits(e => ({ ...e, [id]: { ...e[id], [field]: value } })),
    edited: Object.keys(edits).length > 0,
    reset: () => setEdits({}),
  }
}
