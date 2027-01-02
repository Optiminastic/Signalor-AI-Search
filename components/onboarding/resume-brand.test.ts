import { describe, expect, it } from 'vitest'

import { resumableBrand } from './resume-brand'

const ready = { orgsResolved: true, runsResolved: true, run: undefined }
const fiverr = { id: 136, name: 'Fiverr', url: 'https://www.fiverr.com' }

describe('resumableBrand', () => {
  it('resumes a lone brand that never launched an analysis', () => {
    expect(resumableBrand({ ...ready, projects: [fiverr] }, false)).toEqual(fiverr)
  })

  it('does nothing while the lists are still loading', () => {
    expect(resumableBrand({ ...ready, orgsResolved: false, projects: [fiverr] }, false)).toBeNull()
    expect(resumableBrand({ ...ready, runsResolved: false, projects: [fiverr] }, false)).toBeNull()
  })

  it('does nothing with no brand, several brands, or an analysis that already ran', () => {
    expect(resumableBrand({ ...ready, projects: [] }, false)).toBeNull()
    const two = [fiverr, { id: 2, name: 'B', url: 'https://b.co' }]
    expect(resumableBrand({ ...ready, projects: two }, false)).toBeNull()
    expect(resumableBrand({ ...ready, run: { id: 1 }, projects: [fiverr] }, false)).toBeNull()
  })

  it('never resumes when the person is adding another brand on purpose', () => {
    expect(resumableBrand({ ...ready, projects: [fiverr] }, true)).toBeNull()
  })
})
