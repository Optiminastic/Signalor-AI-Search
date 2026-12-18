import { describe, expect, it } from 'vitest'

import { readable } from './ExplorerBits'

describe('readable', () => {
  it('undoes single and double HTML escaping', () => {
    expect(readable('a.com/?x=1&amp;amp;y=2')).toBe('a.com/?x=1&y=2')
    expect(readable('Tom &amp; Jerry&#39;s &quot;shop&quot;')).toBe('Tom & Jerry\'s "shop"')
  })

  it('leaves plain text alone', () => {
    expect(readable('plain & simple')).toBe('plain & simple')
  })
})
