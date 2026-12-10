'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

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
import { getMasterSow, saveMasterSow } from '@/lib/api/master-sow'
import { queryKeys } from '@/lib/query-keys'

/** Where this browser kept the sheet before it was saved per brand; read once to carry it over. */
const LEGACY_PREFIX = 'signalor.masterSow.'
const DEFAULT_FILTER: SowFilter = { pillar: 'all', week: null, includeLocal: true }
const SAVE_DELAY_MS = 700

interface Saved {
  tier: SowTier
  edits: SowEdits
}

function readLegacy(slug: string): Saved | null {
  try {
    const raw = window.localStorage.getItem(`${LEGACY_PREFIX}${slug}`)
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
 * Tier and edits come from the brand's saved SOW and are saved back shortly after each
 * change, so the whole team sees the same sheet. A brand with nothing saved yet takes
 * this browser's old local copy, if any, and saves it once.
 */
function useSavedSow(): { sheet: Saved; setSheet: (next: Saved) => void } {
  const { email, slug } = useActiveProject()
  const [sheet, setSheetState] = useState<Saved>({ tier: 'growth', edits: {} })
  const loadedFor = useRef<string | null>(null)
  const dirty = useRef(false)
  const query = useQuery({
    queryKey: queryKeys.catalyst.masterSow(slug ?? ''),
    enabled: Boolean(email && slug),
    queryFn: () => getMasterSow(slug as string, email as string),
  })
  const save = useMutation({
    mutationFn: (next: Saved) => saveMasterSow(slug as string, email as string, next),
    onSuccess: () => window.localStorage.removeItem(`${LEGACY_PREFIX}${slug ?? ''}`),
    onError: () =>
      toast.error('Couldn’t save the SOW. Only the brand owner or agency admins can edit it.'),
  })
  useEffect(() => {
    if (!query.data || !slug || loadedFor.current === slug) return
    const legacy = query.data.saved ? null : readLegacy(slug)
    loadedFor.current = slug
    dirty.current = legacy !== null
    setSheetState(legacy ?? { tier: query.data.tier, edits: query.data.edits as SowEdits })
  }, [query.data, slug])
  useDebouncedSave(sheet, dirty, save.mutate)
  const setSheet = (next: Saved): void => {
    dirty.current = true
    setSheetState(next)
  }
  return { sheet, setSheet }
}

function useDebouncedSave(
  sheet: Saved,
  dirty: { current: boolean },
  save: (next: Saved) => void,
): void {
  useEffect(() => {
    if (!dirty.current) return
    const timer = window.setTimeout(() => {
      dirty.current = false
      save(sheet)
    }, SAVE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [sheet, dirty, save])
}

/** The Master SOW sheet's state: saved tier and edits, plus filters that reset each visit. */
export function useMasterSow(): MasterSow {
  const { sheet, setSheet } = useSavedSow()
  const [filter, setFilterState] = useState<SowFilter>(DEFAULT_FILTER)
  const all = useMemo(() => applyEdits(MASTER_SOW, sheet.edits), [sheet.edits])
  return {
    all,
    rows: visibleActivities(all, filter),
    counts: pillarCounts(all, filter.includeLocal),
    filter,
    setFilter: next => setFilterState(f => ({ ...f, ...next })),
    tier: sheet.tier,
    setTier: tier => setSheet({ ...sheet, tier }),
    edit: (id, field, value) =>
      setSheet({
        ...sheet,
        edits: { ...sheet.edits, [id]: { ...sheet.edits[id], [field]: value } },
      }),
    edited: Object.keys(sheet.edits).length > 0,
    reset: () => setSheet({ ...sheet, edits: {} }),
  }
}
