import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { AgentAccess } from '@/features/catalyst/agent-access'
import { AgentUiProvider } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { PromptCards } from '@/features/catalyst/components/agent-page/PromptCards'
import { ReplyCheckNote } from '@/features/catalyst/components/agent-page/ReplyCheckNote'
import type { OwnerPrompt } from '@/lib/api/agent-mode-cards'

const PROMPTS: OwnerPrompt[] = [
  { kind: 'connect', tool: 'notion', name: 'Notion', via: 'app', text: 'Needed to read the page.' },
  { kind: 'connect', tool: 'gmail', name: 'Gmail', via: 'integrations', text: '' },
  { kind: 'shortcut', label: 'Approvals', target: 'tab', key: 'approvals', text: '2 drafts wait.' },
  { kind: 'question', text: 'Pause what?', options: ['Outreach only', 'Everything'] },
]

interface RenderOptions {
  access?: AgentAccess
  latest?: boolean
}

function html({ access = 'owner', latest = true }: RenderOptions = {}): string {
  const ask = access === 'viewer' ? undefined : (): void => undefined
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <AgentUiProvider orgSlug="acme" access={access} ask={ask}>
        <PromptCards prompts={PROMPTS} latest={latest} asked="Read my Notion page" />
      </AgentUiProvider>
    </QueryClientProvider>,
  )
}

describe('PromptCards', () => {
  it('shows a connect button, a shortcut and the choices', () => {
    const page = html()
    expect(page).toContain('Notion is not connected')
    expect(page).toContain('aria-label="Connect Notion"')
    expect(page).toContain('aria-label="Connect Gmail"')
    expect(page).toContain('Approvals')
    expect(page).toContain('/logos/gmail.svg')
    expect(page).toContain('logos.composio.dev/api/notion')
    expect(page).toContain('Outreach only')
    expect(page).not.toContain('disabled=""')
  })

  it('closes the choices of an older reply', () => {
    expect(html({ latest: false })).toContain('disabled=""')
  })

  it('lets a viewer read but not connect or answer', () => {
    const page = html({ access: 'viewer' })
    expect(page).toContain('Only the owner can connect it')
    expect(page).not.toContain('aria-label="Connect Notion"')
    expect(page).toContain('disabled=""')
  })

  it('shows nothing when there is nothing to act on', () => {
    expect(renderToStaticMarkup(<PromptCards prompts={[]} latest asked={null} />)).toBe('')
  })
})

describe('ReplyCheckNote', () => {
  it('is silent for a clean reply and plain for a flagged one', () => {
    expect(renderToStaticMarkup(<ReplyCheckNote check={null} />)).toBe('')
    const note = renderToStaticMarkup(
      <ReplyCheckNote check={{ unverified: ['880'], unbacked: false }} />,
    )
    expect(note).toContain('880')
  })
})
