import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ImportResultBanner } from '@/features/catalyst/components/plan/ImportResultBanner'
import { LagSimulator } from '@/features/catalyst/components/plan/LagSimulator'

const noop = (): void => undefined

describe('lag simulator', () => {
  it('shows a slider per lag group with its value, and a reset', () => {
    const html = renderToStaticMarkup(
      <LagSimulator
        lags={{ techSchema: 20, content: 4, offPage: 12 }}
        onChange={noop}
        onReset={noop}
      />,
    )
    expect(html.match(/type="range"/g)).toHaveLength(3)
    expect(html).toMatch(/>20(<!-- -->)?d</)
    expect(html).toContain('Reset to learned lags')
  })
})

describe('ImportResultBanner', () => {
  it('says how many were added and why rows were skipped', () => {
    const html = renderToStaticMarkup(
      <ImportResultBanner
        result={{
          rows: [{ title: 'A', pillar: 'content', owner: 'agency', sharedAt: null }],
          errors: [{ line: 3, message: 'unknown pillar "SEO"' }],
        }}
        onClose={noop}
      />,
    )
    expect(html).toContain('Imported 1 deliverable')
    expect(html).toContain('skipped 1')
    expect(html).toContain('Line 3: unknown pillar &quot;SEO&quot;')
  })
})
