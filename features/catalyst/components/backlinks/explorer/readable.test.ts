import { describe, expect, it } from 'vitest'

import { pageAddress, readable } from './ExplorerBits'

describe('pageAddress', () => {
  it('drops the tracking part and the site prefix', () => {
    expect(pageAddress('https://www.a.com/open/?ref=H4sIAAA%2B&id=1')).toBe('a.com/open')
    expect(pageAddress('http://a.com/?utm_source=x#top')).toBe('a.com')
    expect(pageAddress('https://a.com/our-story')).toBe('a.com/our-story')
  })
})

describe('readable', () => {
  it('undoes single and double HTML escaping', () => {
    expect(readable('a.com/?x=1&amp;amp;y=2')).toBe('a.com/?x=1&y=2')
    expect(readable('Tom &amp; Jerry&#39;s &quot;shop&quot;')).toBe('Tom & Jerry\'s "shop"')
  })

  it('leaves plain text alone', () => {
    expect(readable('plain & simple')).toBe('plain & simple')
  })
})
