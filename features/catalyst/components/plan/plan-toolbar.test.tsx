import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PlanToolbar } from '@/features/catalyst/components/plan/PlanToolbar'

const noop = vi.fn()
const render = (view: 'master' | 'forecast' | 'sow'): string =>
  renderToStaticMarkup(
    <PlanToolbar
      view={view}
      onView={noop}
      filter="all"
      onFilter={noop}
      onImport={noop}
      onExport={noop}
      onAdd={noop}
      clientEmail=""
      onClientEmail={noop}
    />,
  )

describe('PlanToolbar', () => {
  it('has no Simulate lag button, in any view', () => {
    for (const view of ['master', 'forecast', 'sow'] as const) {
      expect(render(view)).not.toContain('Simulate lag')
    }
  })

  it('has no Show statistics switch, in any view', () => {
    for (const view of ['master', 'forecast', 'sow'] as const) {
      expect(render(view)).not.toContain('Show statistics')
    }
  })

  it('keeps the view dropdown, export and add', () => {
    const html = render('forecast')
    expect(html).toContain('aria-label="View"')
    expect(html).toContain('Export')
    expect(html).toContain('Add Deliverable')
  })
})
