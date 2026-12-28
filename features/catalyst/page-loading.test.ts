import { describe, expect, it } from 'vitest'

import { loadingPage } from '@/features/catalyst/page-loading'

describe('loadingPage', () => {
  it.each([
    ['/dashboard/abc', null, null, 'overview'],
    ['/dashboard/abc/visibility', null, null, 'prompts'],
    ['/dashboard/abc/visibility', 'visibility', null, 'cited-urls'],
    ['/dashboard/abc/visibility', 'visibility', 'insights', 'trends'],
    ['/dashboard/abc/visibility', 'website', null, 'readiness'],
    ['/dashboard/abc/visibility', 'outcomes', 'ai-mentions', 'ai-mentions'],
    ['/dashboard/abc/prompt-tracker/12', null, null, 'prompt'],
    ['/dashboard/abc/competitors/7', null, null, 'competitor'],
    ['/dashboard/abc/socials', null, null, 'social'],
    ['/dashboard/abc/plan', null, null, 'other'],
    ['/dashboard/customers', null, null, 'other'],
    ['/dashboard/brands', null, null, 'other'],
    ['/dashboard', null, null, 'other'],
  ])('%s tab=%s view=%s opens %s', (...row) => {
    const [path, tab, view, page] = row
    expect(loadingPage(path, tab, view)).toBe(page)
  })
})
