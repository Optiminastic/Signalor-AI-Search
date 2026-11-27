import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AddDeliverableDialog } from '@/features/catalyst/components/plan/AddDeliverableDialog'
import { DraftPreview } from '@/features/catalyst/components/plan/DraftPreview'
import { ImportDeliverables } from '@/features/catalyst/components/plan/ImportDeliverables'
import { textToDrafts } from '@/features/catalyst/plan/plan-import-text'

const noop = (): void => undefined

describe('Add Deliverable dialog', () => {
  it('offers adding manually or importing, manual first', () => {
    const html = renderToStaticMarkup(<AddDeliverableDialog onAdd={noop} onClose={noop} />)
    expect(html).toContain('>Add manually<')
    expect(html).toContain('>Import<')
    expect(html).toContain('Deliverable Title')
  })

  it('import starts on ChatGPT with all four sources and a prompt to copy', () => {
    const html = renderToStaticMarkup(<ImportDeliverables onClose={noop} />)
    for (const source of ['ChatGPT', 'Claude', 'Excel', 'Word'])
      expect(html).toContain(`>${source}<`)
    expect(html).toContain('Paste the plan ChatGPT gave you')
    expect(html).toContain('Copy a prompt for ChatGPT')
    expect(html).toMatch(/<button[^>]*disabled[^>]*>[\s\S]*?Find deliverables/)
  })
})

describe('DraftPreview', () => {
  it('lists the drafts with editable pillar and owner, flags guesses, and counts skips', () => {
    const draft = textToDrafts('- Add HowTo schema\n- ab\n- Pitch podcasts')
    const html = renderToStaticMarkup(<DraftPreview draft={draft} onEdit={noop} onRemove={noop} />)
    expect(html).toMatch(/Found <strong[^>]*>2<\/strong>/)
    expect(html).toContain('aria-label="Pillar for Add HowTo schema"')
    expect(html.match(/>auto</g)?.length).toBe(4)
    expect(html).toContain('1 line skipped')
    expect(html).toContain('Line 2: no deliverable title')
  })
})
