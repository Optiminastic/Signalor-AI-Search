// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/features/site/lib/stores/consent-store', () => ({
  useConsentStore: { getState: () => ({ marketing: true }) },
}))
vi.mock('@/lib/env', () => ({
  env: { NEXT_PUBLIC_X_PIXEL_ID: 'px_test', NEXT_PUBLIC_X_EVENT_PURCHASE: 'tw-test-purchase' },
}))

import { resetXPixelForTests, trackXPageView, trackXPurchase } from '@/features/site/lib/x-pixel'

describe('an X Pixel purchase', () => {
  beforeEach(() => {
    resetXPixelForTests()
    delete window.twq
    document.head.innerHTML = ''
  })

  it('carries its amount, currency and a transaction id', () => {
    trackXPageView()
    trackXPurchase({ value: 2500, currency: 'INR', transactionId: 'sub_1' })
    expect(window.twq?.queue.at(-1)).toEqual([
      'event',
      'tw-test-purchase',
      { value: 2500, currency: 'INR', conversion_id: 'sub_1' },
    ])
  })
})
