'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

import { AgentUiProvider } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { PromptCards } from '@/features/catalyst/components/agent-page/PromptCards'
import { ReplyCheckNote } from '@/features/catalyst/components/agent-page/ReplyCheckNote'
import { ReviewDialog } from '@/features/catalyst/components/agent-page/approvals/ReviewDialog'
import { CatalystThemeProvider } from '@/features/catalyst/components/CatalystThemeProvider'
import { ThemeToggleButton } from '@/features/catalyst/components/ThemeToggleButton'
import type { OwnerPrompt } from '@/lib/api/agent-mode-cards'

const PROMPTS: OwnerPrompt[] = [
  {
    kind: 'connect',
    tool: 'notion',
    name: 'Notion',
    via: 'app',
    text: 'Needed to read your launch page.',
  },
  {
    kind: 'connect',
    tool: 'gmail',
    name: 'Gmail',
    via: 'integrations',
    text: 'Approved outreach emails are sent from your own mailbox.',
  },
  {
    kind: 'shortcut',
    label: 'Approvals',
    target: 'tab',
    key: 'approvals',
    text: '2 outreach drafts are waiting for you.',
  },
  {
    kind: 'question',
    text: 'Pause what?',
    options: ['Outreach only', 'Guest posts only', 'Everything'],
  },
]

export default function Preview(): JSX.Element {
  const [client] = useState(() => new QueryClient())
  const [open, setOpen] = useState(false)
  return (
    <QueryClientProvider client={client}>
      <CatalystThemeProvider>
        <AgentUiProvider orgSlug="acme" ask={() => undefined}>
          <main className="min-h-dvh bg-[var(--cat-canvas)] p-10">
            <div className="mx-auto max-w-[720px] text-[14px] text-[var(--cat-ink)]">
              <ThemeToggleButton />
              <p className="mt-4">Outreach can mean two things here. Which should I pause?</p>
              <ReplyCheckNote check={{ unverified: ['880', '12.4'], unbacked: false }} />
              <PromptCards prompts={PROMPTS} latest asked="Read my Notion page" />
              <button type="button" className="mt-6 underline" onClick={() => setOpen(true)}>
                open review dialog
              </button>
              {open && <ReviewDialog orgSlug="acme" actionId="x" onClose={() => setOpen(false)} />}
            </div>
          </main>
        </AgentUiProvider>
      </CatalystThemeProvider>
    </QueryClientProvider>
  )
}
