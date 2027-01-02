import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PreviewBanner } from '@/features/catalyst/components/access/PreviewBanner'

const sub = vi.hoisted(() => ({ endsAt: null as string | null }))
vi.mock('@/hooks/useAccountSettings', () => ({
  useSubscription: () => ({ data: { preview_ends_at: sub.endsAt } }),
}))

describe('PreviewBanner', () => {
  it('says how long is left and links to the plans', () => {
    sub.endsAt = new Date(Date.now() + 3.5 * 86_400_000).toISOString()
    const html = renderToStaticMarkup(<PreviewBanner />)
    expect(html).toContain('open for 4 more days')
    expect(html).toContain('href="/pricing"')
  })

  it('shows nothing without a running preview', () => {
    sub.endsAt = null
    expect(renderToStaticMarkup(<PreviewBanner />)).toBe('')
  })
})
