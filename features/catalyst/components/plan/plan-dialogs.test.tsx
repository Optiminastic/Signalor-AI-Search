import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'

describe('AddDeliverableDialog', () => {
  const html = renderToStaticMarkup(
    <AddDeliverableDialog onAdd={() => undefined} onClose={() => undefined} />,
  )

  it('asks for a title, pillar and owner', () => {
    expect(html).toContain('Deliverable Title')
    expect(html).toContain('>Technical<')
    expect(html).toContain('>Client Content<')
  })

  it('offers cancel and add to plan', () => {
    expect(html).toContain('>Cancel<')
    expect(html).toContain('Add to Plan')
  })
})
