import { describe, expect, it } from 'vitest'

import { SAMPLE_PICKUP } from '@/features/catalyst/plan/pickup-sample'
import { evidenceText, pickupWindow } from '@/features/catalyst/plan/pickup-view-model'
import { pickupText } from '@/features/catalyst/plan/plan-details'
import { DEFAULT_PICKUP, forecast } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import type { Pickup } from '@/lib/api/pickup'

const estimate: Pickup = {
  ...SAMPLE_PICKUP,
  telemetry: false,
  forecast: { min_days: 14, max_days: 21, confidence: 'estimate' },
}

describe('pickup window', () => {
  it('uses the measured window with what it was measured from', () => {
    const w = pickupWindow(SAMPLE_PICKUP)
    expect(w).toMatchObject({ min: 9, max: 13, confidence: 'measured' })
    expect(w.detail).toBe('crawl wait 5d + citation lag 4d')
  })

  it('falls back to the 14–21 day estimate when not measured or not loaded', () => {
    expect(pickupWindow(null)).toEqual(DEFAULT_PICKUP)
    expect(pickupWindow(estimate)).toEqual(DEFAULT_PICKUP)
  })

  it('marks a defaulted citation lag in a partial window', () => {
    const partial: Pickup = {
      ...SAMPLE_PICKUP,
      forecast: { min_days: 12, max_days: 14, confidence: 'partial' },
      parts: {
        ...SAMPLE_PICKUP.parts,
        citation_lag: { median: 7, p75: 7, samples: 2, source: 'default' },
      },
    }
    expect(pickupWindow(partial).detail).toBe('crawl wait 5d + citation lag 7d (default)')
  })

  it('moves every impact window with the measured pickup', () => {
    const shared = SAMPLE_DELIVERABLES.find(d => d.sharedAt && d.liveAt)
    if (!shared) throw new Error('sample needs a live deliverable')
    const lags = { techSchema: 16, content: 4, offPage: 12 }
    const before = forecast(shared, lags)
    const after = forecast(shared, lags, pickupWindow(SAMPLE_PICKUP))
    expect(before.impact?.from).not.toBe(after.impact?.from)
    expect(new Date(after.impact?.from ?? '') < new Date(before.impact?.from ?? '')).toBe(true) // 9d < 14d
  })

  it('formula and evidence text say how solid the number is', () => {
    expect(pickupText(DEFAULT_PICKUP)).toBe('14–21d (estimate)')
    expect(pickupText(pickupWindow(SAMPLE_PICKUP))).toBe(
      '9–13d (measured: crawl wait 5d + citation lag 4d)',
    )
    expect(evidenceText(SAMPLE_PICKUP)).toContain('Measured from 41 crawl samples and 12 citations')
    expect(evidenceText(estimate)).toContain('No AI crawler data yet')
  })
})
