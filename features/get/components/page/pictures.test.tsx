import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ENGINES } from '@/features/site/components/home/engines'

import { ApprovePicture } from './ApprovePicture'
import { EnginesPicture } from './EnginesPicture'
import { JobPicture } from './JobPicture'
import { ToolsPicture } from './ToolsPicture'
import { WeekPicture } from './WeekPicture'

// The server renders every scene's last frame, so these check the finished pictures.
describe('EnginesPicture', () => {
  it('counts one vote for every engine the product tracks', () => {
    const html = renderToStaticMarkup(<EnginesPicture />)
    for (const engine of ENGINES) expect(html).toContain(engine.name)
    const votes = [...html.matchAll(/<\/span>(\d) of 6/g)].map(match => Number(match[1]))
    expect(votes).toEqual([1, 4, 1])
  })
})

describe('JobPicture', () => {
  it('finishes every step but the one that needs a person', () => {
    const html = renderToStaticMarkup(<JobPicture />)
    expect(html.match(/<li class="ui-atrc__step" data-state="done"/g)).toHaveLength(4)
    expect(html).toContain('Needs your yes')
  })
})

describe('ToolsPicture', () => {
  it('ends with every tool used and the drafts waiting', () => {
    const html = renderToStaticMarkup(<ToolsPicture />)
    expect(html.match(/ui-awbc__tool" data-state="done"/g)).toHaveLength(3)
    expect(html).toContain('2 drafts are waiting for your yes')
  })
})

describe('WeekPicture', () => {
  it('leaves only the decision open at the end of the week', () => {
    const html = renderToStaticMarkup(<WeekPicture />)
    expect(html.match(/ui-alc__block" data-status="waiting"/g)).toHaveLength(1)
    expect(html).not.toMatch(/ui-alc__block" data-status="(running|ahead)"/)
  })
})

describe('ApprovePicture', () => {
  it('shows the old and the new words of every suggestion', () => {
    const html = renderToStaticMarkup(<ApprovePicture />)
    expect(html.match(/<del /g)).toHaveLength(3)
    expect(html.match(/<ins /g)).toHaveLength(3)
  })
})
