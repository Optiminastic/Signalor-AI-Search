import { describe, expect, it } from 'vitest'

import { maskSecret, orderSnippet } from '@/features/catalyst/signals/server-snippet'

describe('server order snippet', () => {
  const code = orderSnippet('https://api.signalor.ai/api/signals/server/collect/')

  it('posts one order to the server endpoint with the token from the env', () => {
    expect(code).toContain("await fetch('https://api.signalor.ai/api/signals/server/collect/'")
    expect(code).toContain('process.env.SIGNALOR_SERVER_TOKEN')
    expect(code).toContain("type: 'order'")
    expect(code).toContain("h.get('user-agent')")
  })

  it('never contains a secret', () => {
    expect(code).not.toMatch(/Bearer [a-z0-9]/i)
  })

  it('masks secrets on screen', () => {
    expect(maskSecret('12:abcdef.signature0123')).toBe('12:a…0123')
    expect(maskSecret('short')).toBe('•••••')
  })
})
