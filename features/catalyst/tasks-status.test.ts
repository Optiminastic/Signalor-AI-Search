import { describe, expect, it } from 'vitest'

import { formatStatus, isTaskDone, isTaskStarted } from './tasks-data'

describe('an action that waits for the client', () => {
  it('is under way, not done, and named in plain words', () => {
    expect(isTaskStarted('awaiting_client')).toBe(true)
    expect(isTaskDone('awaiting_client')).toBe(false)
    expect(formatStatus('awaiting_client')).toBe('Awaiting client')
  })
})

describe('isTaskStarted', () => {
  it('is false before the work begins and after it ends', () => {
    for (const status of ['pending', 'open', 'completed', 'verified', 'dismissed']) {
      expect(isTaskStarted(status)).toBe(false)
    }
  })
})
