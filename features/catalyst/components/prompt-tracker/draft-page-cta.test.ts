import { describe, expect, it } from 'vitest'

import { draftPagePath, needsDraftPage } from './draft-page-cta'

describe('needsDraftPage', () => {
  it('offers a draft when no AI answer names the brand', () => {
    expect(needsDraftPage({ visibility: 0 })).toBe(true)
  })

  it('does not offer one once the brand shows up at all', () => {
    expect(needsDraftPage({ visibility: 1 })).toBe(false)
    expect(needsDraftPage({ visibility: 60 })).toBe(false)
  })
})

describe('draftPagePath', () => {
  it('opens the new draft in Content Studio', () => {
    expect(draftPagePath((sub = '') => `/dashboard/acme/${sub}`, 42)).toBe(
      '/dashboard/acme/optimisation?tab=drafts&draft=42',
    )
  })
})
