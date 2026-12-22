import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AiMentionsToolbar } from '@/features/catalyst/components/ai-mentions/AiMentionsToolbar'
import { MentionsSummaryStrip } from '@/features/catalyst/components/ai-mentions/MentionsSummaryStrip'
import { QuestionsCard } from '@/features/catalyst/components/ai-mentions/QuestionsCard'
import { ShareCard } from '@/features/catalyst/components/ai-mentions/ShareCard'
import { SAMPLE_AI_MENTIONS } from '@/features/catalyst/signals/ai-mentions-sample'
import {
  mentionsChange,
  namedIn,
  shareChange,
} from '@/features/catalyst/signals/ai-mentions-view-model'
import { aiMentionsSchema, type AiMentionsLatest } from '@/lib/api/ai-mentions'

const latest = SAMPLE_AI_MENTIONS.latest as AiMentionsLatest
const noop = (): void => undefined

describe('AI mentions view model', () => {
  it('changes vs last week, hidden when there is no previous week', () => {
    expect(mentionsChange(latest)).toBe('+12% vs last week')
    expect(shareChange(latest)).toBe('+1.6 pts vs last week')
    expect(mentionsChange({ ...latest, previous: null })).toBeNull()
    expect(shareChange({ ...latest, share: null })).toBeNull()
  })

  it('names the brand only on its own questions', () => {
    expect(namedIn(['peec.ai'], 'signalor.ai', true)).toEqual(['signalor.ai', 'peec.ai'])
    expect(namedIn(['peec.ai'], 'signalor.ai', false)).toEqual(['peec.ai'])
  })
})

describe('AI mentions components', () => {
  it('summary shows totals, share and gaps; no competitors shows a dash, never 0%', () => {
    const html = renderToStaticMarkup(<MentionsSummaryStrip latest={latest} />)
    expect(html).toContain('21.4%')
    expect(html).toContain('+12% vs last week')
    const alone = renderToStaticMarkup(<MentionsSummaryStrip latest={{ ...latest, share: null }} />)
    expect(alone).toContain('add competitors to compare')
  })

  it('share card lists you first', () => {
    const html = renderToStaticMarkup(<ShareCard players={latest.players} />)
    expect(html.indexOf('signalor.ai (you)')).toBeLessThan(html.indexOf('profound.com'))
  })

  it('questions card opens on your questions and explains an empty tab', () => {
    const html = renderToStaticMarkup(
      <QuestionsCard latest={latest} tracked={null} onTrack={noop} />,
    )
    expect(html).toContain('how do i track my brand in chatgpt answers')
    expect(html).toContain('Google AI Overview')
    const none = renderToStaticMarkup(
      <QuestionsCard
        latest={{ ...latest, brand_questions: [], gap_questions: [] }}
        tracked={null}
        onTrack={noop}
      />,
    )
    expect(none).toContain('No gaps found')
  })

  it('toolbar labels ChatGPT as US English and the market for Google', () => {
    const html = renderToStaticMarkup(
      <AiMentionsToolbar
        data={SAMPLE_AI_MENTIONS}
        running={false}
        onRefresh={noop}
        onMarket={noop}
      />,
    )
    expect(html).toContain(
      'ChatGPT data is United States English; Google AI Overviews are United Kingdom.',
    )
  })

  it('parses a backend payload before the first refresh', () => {
    const parsed = aiMentionsSchema.parse({
      configured: false,
      market: { code: 'US', name: 'United States' },
      last_attempt: null,
      latest: null,
    })
    expect(parsed.trend).toEqual([])
  })
})
