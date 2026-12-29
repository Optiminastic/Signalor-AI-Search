import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { FREE_KIT } from '@/features/catalyst/components/backlinks/free-kit/free-kit-data'
import { tickKey } from '@/features/catalyst/components/backlinks/free-kit/free-kit-progress'
import { FreeKitSiteCard } from '@/features/catalyst/components/backlinks/free-kit/FreeKitSiteCard'

const G2 = FREE_KIT[0]

describe('FreeKitSiteCard', () => {
  it('shows the steps as checkboxes and links out safely', () => {
    const html = renderToStaticMarkup(
      <FreeKitSiteCard site={G2} ticks={new Set()} onToggle={() => undefined} />,
    )
    expect(html.match(/type="checkbox"/g)).toHaveLength(G2.steps.length)
    expect(html).toContain('href="https://sell.g2.com"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain(`0 of ${String(G2.steps.length)}`)
  })

  it('says Done once every step is ticked', () => {
    const ticks = new Set(G2.steps.map((_, i) => tickKey('g2', i)))
    const html = renderToStaticMarkup(
      <FreeKitSiteCard site={G2} ticks={ticks} onToggle={() => undefined} />,
    )
    expect(html).toContain('Done')
    expect(html).toContain('checked=""')
  })
})
