import { describe, expect, it } from 'vitest'

import {
  completeness,
  draftChecklist,
  listingChecklist,
} from '@/features/catalyst/components/agent-page/business/business-model'
import { countOf, share } from '@/features/catalyst/components/agent-page/charts/chart-model'
import type { BusinessDraft, BusinessPhoto } from '@/lib/api/agent-mode-business-profile'

const DRAFT: BusinessDraft = {
  name: 'Brand Store',
  primaryCategory: '',
  extraCategories: [],
  address: '22 MG Road',
  hideAddress: false,
  serviceArea: '',
  phone: '  ',
  website: 'https://brand.example',
  hours: { mon: '09:00-18:00', tue: '' },
  description: '',
}

const LOGO: BusinessPhoto = { id: 1, kind: 'logo', url: '', width: 400, height: 400 }

const missing = (items: { key: string; done: boolean }[]): string[] =>
  items.filter(item => !item.done).map(item => item.key)

describe('draftChecklist', () => {
  it('marks each detail of the draft as filled in or missing', () => {
    const items = draftChecklist({ draft: DRAFT, photos: [LOGO], photosEnabled: true })
    expect(items).toHaveLength(9)
    expect(missing(items)).toEqual(['category', 'phone', 'description', 'cover'])
  })

  it('asks for the areas served instead of the address when the address is hidden', () => {
    const draft = { ...DRAFT, hideAddress: true }
    const items = draftChecklist({ draft, photos: [], photosEnabled: true })
    expect(items.map(item => item.key)).toContain('service_area')
    expect(items.map(item => item.key)).not.toContain('address')
    expect(missing(items)).toContain('service_area')
  })

  it('leaves photos out when uploads are not switched on', () => {
    const items = draftChecklist({ draft: DRAFT, photos: [], photosEnabled: false })
    expect(items.map(item => item.key)).not.toContain('logo')
    expect(items).toHaveLength(7)
  })

  it('counts hours only when a day has them', () => {
    const draft = { ...DRAFT, hours: { mon: '' } }
    expect(missing(draftChecklist({ draft, photos: [], photosEnabled: false }))).toContain('hours')
  })
})

describe('listingChecklist', () => {
  it('reads what the listing on Google shows', () => {
    const items = listingChecklist({
      name: 'Brand Store',
      address: '22 MG Road',
      category: 'Bakery',
      website: '',
      phone: '',
      rating: null,
      reviews: null,
      link: '',
    })
    expect(missing(items)).toEqual(['phone', 'website', 'reviews'])
  })
})

describe('completeness', () => {
  it('splits a checklist into filled in and missing', () => {
    const slices = completeness(draftChecklist({ draft: DRAFT, photos: [], photosEnabled: false }))
    expect(countOf(slices, 'done')).toBe(4)
    expect(countOf(slices, 'missing')).toBe(3)
    expect(share(slices[0], slices)).toBe(57)
  })

  it('is 0% for an empty checklist', () => {
    const slices = completeness([])
    expect(share(slices[0], slices)).toBe(0)
  })
})
