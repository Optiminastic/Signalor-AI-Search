import { describe, expect, it } from 'vitest'

import { fallbackTransactionId } from './track-purchase'

describe('fallbackTransactionId', () => {
  it('never contains the email and is stable per customer', async () => {
    const id = await fallbackTransactionId(' Jane@Acme.com ')
    expect(id).toMatch(/^user:[0-9a-f]{32}$/)
    expect(id).not.toContain('jane')
    expect(await fallbackTransactionId('jane@acme.com')).toBe(id)
    expect(await fallbackTransactionId('other@acme.com')).not.toBe(id)
  })
})
