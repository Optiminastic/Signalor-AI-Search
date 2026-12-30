import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { AccessState } from '@/features/catalyst/access'
import { AccessGate } from '@/features/catalyst/components/access/AccessGate'

const state = vi.hoisted(() => ({ value: 'visible' as AccessState }))
vi.mock('@/features/catalyst/components/access/useAccess', () => ({
  useAccess: () => state.value,
}))

const render = (): string =>
  renderToStaticMarkup(
    <AccessGate section="competitors" label="Competitors">
      <p>real section content</p>
    </AccessGate>,
  )

describe('AccessGate', () => {
  beforeEach(() => {
    state.value = 'visible'
  })

  it('shows a visible section as it is', () => {
    const html = render()
    expect(html).toContain('real section content')
    expect(html).not.toContain('Unlock')
  })

  it('shows the top of a blurred section and blurs the rest behind an unlock button', () => {
    state.value = 'blurred'
    const html = render()
    expect(html).toContain('real section content')
    expect(html).toContain('backdrop-blur')
    expect(html).toContain('Unlock Competitors')
  })

  it('never renders a locked section, so it asks the server for nothing', () => {
    state.value = 'locked'
    const html = render()
    expect(html).not.toContain('real section content')
    expect(html).toContain('Competitors is locked')
    expect(html).toContain('Unlock')
  })
})
