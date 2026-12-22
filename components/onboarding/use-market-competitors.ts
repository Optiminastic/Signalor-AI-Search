'use client'

import { useState, type Dispatch, type SetStateAction } from 'react'

import { suggestCompetitors } from '@/lib/api/onboarding-profile'

import { serializeCompetitorRows } from './competitor-rows'
import type { ProfileValues } from './profile-fields'

interface MarketCompetitorsInput {
  orgId: number | null
  values: ProfileValues
  setValues: Dispatch<SetStateAction<ProfileValues>>
}

interface MarketCompetitors {
  /** Use as the form's onChange: a new market fetches that market's competitors. */
  change: (next: ProfileValues) => void
  suggesting: boolean
}

/** Picking a market replaces the competitor list with direct competitors in that market. */
export function useMarketCompetitors({
  orgId,
  values,
  setValues,
}: MarketCompetitorsInput): MarketCompetitors {
  const [suggesting, setSuggesting] = useState(false)

  const change = (next: ProfileValues): void => {
    setValues(next)
    if (!orgId || !next.markets || next.markets === values.markets) return
    setSuggesting(true)
    suggestCompetitors({ orgId, market: next.markets, about: next.summary })
      .then(rows => {
        if (rows.length === 0) return
        const competitors = serializeCompetitorRows(rows)
        // Only if the owner hasn't picked another market meanwhile.
        setValues(v => (v.markets === next.markets ? { ...v, competitors } : v))
      })
      .catch(() => undefined)
      .finally(() => setSuggesting(false))
  }

  return { change, suggesting }
}
