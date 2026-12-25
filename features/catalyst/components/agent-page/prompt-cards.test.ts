import { describe, expect, it } from 'vitest'

import {
  checkNote,
  promptsToShow,
  shortcutTarget,
} from '@/features/catalyst/components/agent-page/prompt-cards'
import type { OwnerPrompt, ShortcutPrompt } from '@/lib/api/agent-mode-cards'
import { chatMessageSchema } from '@/lib/api/agent-mode-chat'

const connect = (tool: string): OwnerPrompt => ({
  kind: 'connect',
  tool,
  name: tool,
  via: 'app',
  text: '',
})
const shortcut = (key: string, target: 'tab' | 'page' = 'tab'): ShortcutPrompt => ({
  kind: 'shortcut',
  label: key,
  target,
  key,
  text: '',
})
const question: OwnerPrompt = { kind: 'question', text: 'Pause what?', options: ['A', 'B'] }

describe('promptsToShow', () => {
  it('shows each button once and puts the question last', () => {
    const shown = promptsToShow([
      question,
      connect('notion'),
      shortcut('approvals'),
      connect('notion'),
    ])
    expect(shown.map(p => p.kind)).toEqual(['connect', 'shortcut', 'question'])
  })

  it('keeps a reply from turning into a menu', () => {
    const many = ['approvals', 'runs', 'brain', 'memory'].map(key => shortcut(key))
    expect(promptsToShow(many)).toHaveLength(2)
  })
})

describe('shortcutTarget', () => {
  it('opens a visible Agent tab', () => {
    expect(shortcutTarget(shortcut('approvals'), 'acme')).toEqual({ tab: 'approvals' })
  })

  it('leads nowhere for a hidden or unknown tab', () => {
    expect(shortcutTarget(shortcut('social'), 'acme')).toBeNull()
    expect(shortcutTarget(shortcut('billing'), 'acme')).toBeNull()
  })

  it('links a dashboard page, and only a path we expect', () => {
    expect(shortcutTarget(shortcut('prompt-tracker', 'page'), 'acme')).toEqual({
      href: '/dashboard/acme/prompt-tracker',
    })
    expect(shortcutTarget(shortcut('../admin', 'page'), 'acme')).toBeNull()
  })
})

describe('checkNote', () => {
  it('says nothing for a clean reply', () => {
    expect(checkNote(null)).toBeNull()
  })

  it('names the figures that could not be confirmed', () => {
    expect(checkNote({ unverified: ['880'], unbacked: false })).toContain('880')
  })

  it('warns when a claimed change did not happen', () => {
    expect(checkNote({ unverified: [], unbacked: true })).toContain('nothing was changed')
  })
})

describe('a chat message from the server', () => {
  const base = { id: 1, role: 'assistant', status: 'complete', content: 'Hi', duration_ms: 10 }

  it('carries its buttons and what the check found', () => {
    const message = chatMessageSchema.parse({
      ...base,
      tool_trace: [
        { tool: 'show_shortcut', write: false, ok: true, prompt: shortcut('approvals') },
        { tool: 'verify_reply', write: false, ok: false, unverified: ['880'] },
      ],
    })
    expect(message.prompts).toHaveLength(1)
    expect(message.check).toEqual({ unverified: ['880'], unbacked: false })
    expect(message.changedPlan).toBe(false)
  })

  it('drops a button it does not recognise and keeps the reply', () => {
    const message = chatMessageSchema.parse({
      ...base,
      tool_trace: [{ tool: 'x', write: false, ok: true, prompt: { kind: 'pay', amount: 5 } }],
    })
    expect(message.prompts).toEqual([])
    expect(message.check).toBeNull()
  })
})
