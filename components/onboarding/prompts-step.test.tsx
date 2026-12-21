import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PromptsStep } from '@/components/onboarding/prompts-step'
import type * as WizardStore from '@/stores/useOnboardingWizardStore'

const SITE_URL = 'https://ltm.example.com'
const LONG_PROMPT =
  'Which AI-centric technology services partners help a global enterprise move a large legacy estate to the cloud without a long freeze?'
const SHORT_PROMPT = 'Best technology services partners for AI?'

vi.mock('@/services/onboarding.service', () => ({
  suggestPrompts: vi.fn().mockResolvedValue([]),
}))

// Server rendering reads a zustand store's initial state, so hand the step its state directly.
vi.mock('@/stores/useOnboardingWizardStore', async importOriginal => {
  const actual = await importOriginal<typeof WizardStore>()
  return {
    ...actual,
    useOnboardingWizardStore: () => ({
      companyName: 'LTM',
      siteUrl: SITE_URL,
      orgId: 1,
      prompts: [LONG_PROMPT, SHORT_PROMPT],
      promptsFor: actual.siteKey(SITE_URL),
      setPrompts: vi.fn(),
      setStep: vi.fn(),
    }),
  }
})

function promptClasses(html: string, startsWith: string): string | undefined {
  return html.match(new RegExp(`<span class="([^"]*)">${startsWith}`))?.[1]
}

describe('PromptsStep', () => {
  it('renders the full text of every prompt', () => {
    const html = renderToStaticMarkup(<PromptsStep />)
    expect(html).toContain(LONG_PROMPT)
    expect(html).toContain(SHORT_PROMPT)
  })

  it('wraps long prompts instead of cutting them off with an ellipsis', () => {
    const classes = promptClasses(renderToStaticMarkup(<PromptsStep />), 'Which AI-centric')
    expect(classes).toBeDefined()
    expect(classes).not.toMatch(/\btruncate\b/)
    expect(classes).toMatch(/\bbreak-words\b/)
  })
})
