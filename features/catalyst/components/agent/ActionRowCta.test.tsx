import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ActionRow } from '@/features/catalyst/components/agent/ActionRow'
import { ActionRowCta } from '@/features/catalyst/components/agent/ActionRowCta'
import { ContentActionRow } from '@/features/catalyst/components/agent/ContentActionRow'
import type { AgentAction } from '@/lib/api/agent'

vi.mock('next/navigation', () => ({
  useParams: () => ({ slug: 'bandra' }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/dashboard/bandra/actions',
}))
vi.mock('@/components/providers/view-transition-provider', () => ({
  useViewTransitionNavigate: () => vi.fn(),
}))
vi.mock('@/hooks/useActiveProject', () => ({
  useActiveProject: () => ({ email: 'o@example.test', slug: 'bandra' }),
}))

function action(overrides: Partial<AgentAction>): AgentAction {
  return {
    action_id: 7,
    recommendation_id: null,
    title: 'Improve the rooms page copy',
    finding_code: '',
    description: '',
    pillar: 'content',
    group: 'Content',
    priority: 'high',
    rank: 1,
    is_top_fix: false,
    measured_lift: null,
    effort: { difficulty: '', minutes: 0 },
    status: 'pending',
    kind: 'open',
    in_sow: false,
    page_url: '',
    rewrite_ready: false,
    ...overrides,
  }
}

function render(a: AgentAction, group: string): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <ActionRowCta action={a} group={group} />
    </QueryClientProvider>,
  )
}

describe('ActionRowCta', () => {
  it('sends a new-page Content action to its draft on the Content page', () => {
    const html = render(
      action({ title: 'Create a new page for boutique hotels near BKC' }),
      'Content',
    )
    expect(html).toContain('Draft with Agent')
    expect(html).toContain('href="/dashboard/bandra/content?action=7"')
  })

  it('sends an existing-page Content action to the Page Enhancer', () => {
    const html = render(action({}), 'Content')
    expect(html).toContain('Fix with agent')
    expect(html).toContain('href="/dashboard/bandra/content?fix=7"')
  })

  it('opens the Page Enhancer on the page the action was found on', () => {
    const html = render(action({ page_url: 'https://bandra.example/menu' }), 'Content')
    expect(html).toContain(
      'href="/dashboard/bandra/content?page=https%3A%2F%2Fbandra.example%2Fmenu&amp;fix=7"',
    )
  })

  it('says Review rewrite when a rewrite for the action is already waiting', () => {
    const html = render(action({ rewrite_ready: true }), 'Content')
    expect(html).toContain('Review rewrite')
    expect(html).not.toContain('Fix with agent')
  })

  it('offers the GitHub auto-fix and a locked DFY option on auto-fixable On-site actions', () => {
    const html = render(action({ group: 'On-site', kind: 'auto' }), 'On-site')
    expect(html).toContain('Auto-fix (GitHub PR)')
    expect(html).toContain('href="/dashboard/bandra/tasks/7"')
    expect(html).toMatch(/<button[^>]*disabled[^>]*>.*DFY Tech Fix \(\$99\)/)
  })

  it('keeps Start on On-site actions the agent cannot fix, with DFY locked beside it', () => {
    const html = render(action({ group: 'On-site', kind: 'open' }), 'On-site')
    expect(html).not.toContain('Auto-fix')
    expect(html).toContain('Review')
    expect(html).toContain('DFY Tech Fix ($99)')
  })

  it('shows the status instead of a button once the task is done', () => {
    const html = render(action({ status: 'completed' }), 'Content')
    expect(html).not.toContain('Fix with agent')
  })

  it('shows the plain name of a known issue, in both row styles', () => {
    const jargon = action({ finding_code: 'no_jsonld', title: 'Add JSON-LD Structured Data' })
    for (const row of [
      <ActionRow key="row" action={jargon} group="On-site" />,
      <ContentActionRow key="content" action={jargon} />,
    ]) {
      const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>{row}</QueryClientProvider>,
      )
      expect(html).toContain('Help AI understand your page with extra details')
      expect(html).not.toContain('JSON-LD')
    }
  })

  it('tags only actions on the Plan as SOW, in both row styles', () => {
    const wrap = (node: JSX.Element): string =>
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>,
      )
    const sow = action({ in_sow: true })
    const plain = action({ in_sow: false })
    expect(wrap(<ContentActionRow action={sow} />)).toContain('>SOW<')
    expect(wrap(<ContentActionRow action={plain} />)).not.toContain('>SOW<')
    expect(wrap(<ActionRow action={sow} group="On-site" />)).toContain('>SOW<')
  })
})
