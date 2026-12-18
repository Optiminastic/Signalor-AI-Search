import { describe, expect, it } from 'vitest'

import { resumableBrandUrl } from './resume-brand'

const ready = { orgsResolved: true, runsResolved: true, run: undefined }
const fiverr = { url: 'https://www.fiverr.com' }

describe('resumableBrandUrl', () => {
  it('resumes a lone brand that never launched an analysis', () => {
    expect(resumableBrandUrl({ ...ready, projects: [fiverr] }, false)).toBe(
      'https://www.fiverr.com',
    )
  })

  it('does nothing while the lists are still loading', () => {
    expect(resumableBrandUrl({ ...ready, orgsResolved: false, projects: [fiverr] }, false)).toBe('')
    expect(resumableBrandUrl({ ...ready, runsResolved: false, projects: [fiverr] }, false)).toBe('')
  })

  it('does nothing when there is no brand, several brands, or an analysis already ran', () => {
    expect(resumableBrandUrl({ ...ready, projects: [] }, false)).toBe('')
    expect(
      resumableBrandUrl({ ...ready, projects: [fiverr, { url: 'https://b.co' }] }, false),
    ).toBe('')
    expect(resumableBrandUrl({ ...ready, run: { id: 1 }, projects: [fiverr] }, false)).toBe('')
  })

  it('never prefills when the person is adding another brand on purpose', () => {
    expect(resumableBrandUrl({ ...ready, projects: [fiverr] }, true)).toBe('')
  })
})
