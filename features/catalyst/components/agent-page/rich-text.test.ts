import { describe, expect, it } from 'vitest'

import { toBlocks, toPair, toSections } from '@/features/catalyst/components/agent-page/rich-text'

const REPLY = [
  'Hi! Here is where things stand:',
  '**Your plan (Dec 14 - Jan 10)** is ready with 37 tasks.',
  '',
  '**Waiting for you now:**',
  '- **5 drafts** need approval',
  '## To unlock more',
  '1. Connect Gmail',
  '2) Connect Search Console',
  'What would you like to focus on first?',
].join('\n')

describe('toBlocks', () => {
  it('reads headings written as ## or as a bold-only line, without the colon', () => {
    const headings = toBlocks(REPLY).filter(b => b.kind === 'h')
    expect(headings).toEqual([
      { kind: 'h', text: 'Waiting for you now' },
      { kind: 'h', text: 'To unlock more' },
    ])
  })

  it('keeps a line that only starts bold as a paragraph', () => {
    expect(toBlocks(REPLY)[1]).toEqual({
      kind: 'p',
      text: '**Your plan (Dec 14 - Jan 10)** is ready with 37 tasks.',
    })
  })

  it('groups bullets and numbered steps into their own lists', () => {
    const blocks = toBlocks(REPLY)
    expect(blocks.find(b => b.kind === 'ul')).toEqual({
      kind: 'ul',
      items: ['**5 drafts** need approval'],
    })
    expect(blocks.find(b => b.kind === 'ol')).toEqual({
      kind: 'ol',
      items: ['Connect Gmail', 'Connect Search Console'],
    })
  })

  it('shows escaped Markdown characters plainly', () => {
    expect(toBlocks('Use \\*\\* for bold')).toEqual([{ kind: 'p', text: 'Use ** for bold' }])
  })
})

describe('tables and callouts', () => {
  it('turns a list of "Label: value" lines into a table, keeping bold in the value', () => {
    const [block] = toBlocks('- SignalorAI: **0 keywords** in top 10\n- Profound: 9 keywords')
    expect(block).toEqual({
      kind: 'table',
      head: [],
      rows: [
        ['SignalorAI', '**0 keywords** in top 10'],
        ['Profound', '9 keywords'],
      ],
    })
  })

  it('accepts names with a dot in them as labels', () => {
    expect(toPair('Otterly.AI: 33.0%')).toEqual({ label: 'Otterly.AI', value: '33.0%' })
  })

  it('reads a bold label with the colon inside or outside the bold', () => {
    expect(toPair('**Connect Gmail:** so emails can go out')).toEqual({
      label: 'Connect Gmail',
      value: 'so emails can go out',
    })
    expect(toPair('**Status**: active')).toEqual({ label: 'Status', value: 'active' })
  })

  it('leaves ordinary bullets, single pairs and sentences alone', () => {
    expect(toBlocks('- Connect Gmail\n- Profound: 9 keywords')[0].kind).toBe('ul')
    expect(toBlocks('- Profound: 9 keywords')[0].kind).toBe('ul')
    expect(toPair('We checked this. Note: it failed')).toBeNull()
    expect(toPair('See https://example.com for more')).toBeNull()
  })

  it('reads a Markdown table with its header row', () => {
    const text = [
      'Before',
      '| Brand | Share |',
      '|---|---|',
      '| Profound | 36% |',
      '| Peec AI | 31% |',
      'After',
    ].join('\n')
    expect(toBlocks(text)).toEqual([
      { kind: 'p', text: 'Before' },
      {
        kind: 'table',
        head: ['Brand', 'Share'],
        rows: [
          ['Profound', '36%'],
          ['Peec AI', '31%'],
        ],
      },
      { kind: 'p', text: 'After' },
    ])
  })

  it('sets a bold-led paragraph apart as a callout', () => {
    expect(toBlocks('**The gap:** Competitors rank and you do not.')[0]).toEqual({
      kind: 'note',
      label: 'The gap',
      text: 'Competitors rank and you do not.',
    })
    expect(toBlocks('The gap: plain text stays a paragraph')[0].kind).toBe('p')
  })
})

describe('toSections', () => {
  it('puts the opening lines first, then one section per heading', () => {
    const sections = toSections(REPLY)
    expect(sections.map(s => [s.title, s.blocks.length])).toEqual([
      ['', 2],
      ['Waiting for you now', 1],
      ['To unlock more', 2],
    ])
  })

  it('handles a reply with no headings and an empty reply', () => {
    expect(toSections('Just one line.')).toEqual([
      { title: '', blocks: [{ kind: 'p', text: 'Just one line.' }] },
    ])
    expect(toSections('')).toEqual([])
  })
})

describe('divider lines', () => {
  it('drops a Markdown rule instead of showing it as text', () => {
    const blocks = toBlocks('Before\n\n---\n\nAfter\n***\n___')
    expect(blocks).toEqual([
      { kind: 'p', text: 'Before' },
      { kind: 'p', text: 'After' },
    ])
  })

  it('keeps a line that only looks like one', () => {
    expect(toBlocks('-- not a rule')).toEqual([{ kind: 'p', text: '-- not a rule' }])
  })
})
