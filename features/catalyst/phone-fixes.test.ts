import { describe, expect, it } from 'vitest'

import { fixKind } from '@/features/catalyst/fix-kinds'
import { fixGroup, fixGroupText, fixTotal, pagePath } from '@/features/catalyst/phone-fixes'
import { phoneTab } from '@/features/catalyst/phone-score'
import { fixListSchema } from '@/lib/api/fixes'

const LIST = fixListSchema.parse({
  full: false,
  groups: [
    {
      key: 'on_page',
      count: 2,
      items: [
        { id: 1, severity: 'critical', title: 'A', steps: ['Do it'] },
        { id: 2, severity: 'something new', title: 'B', locked: true },
      ],
    },
    { key: 'off_page', count: 11 },
  ],
})

describe('phone fixes', () => {
  it('counts the three groups together', () => {
    expect(fixTotal(LIST)).toBe(13)
  })

  it('reads a list with parts missing', () => {
    expect(LIST.problems).toBeNull()
    expect(fixGroup(LIST, 'on_page')?.items[1]?.severity).toBe('notice')
    expect(fixGroup(LIST, 'content')).toBeUndefined()
  })

  it('opens a group or a tab from the address, never both', () => {
    expect(fixGroupText('off-page')?.key).toBe('off_page')
    expect(fixGroupText('fix')).toBeUndefined()
    expect(phoneTab('fix')).toBe('fix')
  })

  it('shortens an address', () => {
    expect(pagePath('https://www.brand.in/a/')).toBe('/a')
    expect(pagePath('https://www.brand.in/')).toBe('brand.in')
  })

  it('says what is wrong, and nothing for a kind it does not know', () => {
    expect(fixKind('http4xx').reason).toBe('Page not found')
    expect(fixKind('geo_prompt_lost').reason).toBe('')
  })
})
