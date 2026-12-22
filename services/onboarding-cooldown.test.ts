import { describe, expect, it } from 'vitest'

import { ApiError } from '@/lib/api/client'
import { cooldownRetryAt } from '@/services/onboarding.service'

describe('cooldownRetryAt', () => {
  it('reads when the next analysis is allowed from a 429', () => {
    const err = new ApiError('analysed recently', 429, { next_allowed_at: '2026-12-15T05:16:13Z' })
    expect(cooldownRetryAt(err)).toBe('2026-12-15T05:16:13Z')
  })

  it('ignores other errors and a 429 without a time', () => {
    expect(cooldownRetryAt(new ApiError('limit', 403, { next_allowed_at: 'x' }))).toBeUndefined()
    expect(cooldownRetryAt(new ApiError('busy', 429, {}))).toBeUndefined()
    expect(cooldownRetryAt(new Error('boom'))).toBeUndefined()
  })
})
