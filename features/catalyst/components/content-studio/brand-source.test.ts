import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

// The brand comes from the address bar (useActiveProject). The switcher's remembered
// brand (useActiveRunSlug) once showed one brand's articles on another brand's page.
const FILES = [
  'features/catalyst/components/content-studio/useContentPage.ts',
  'features/catalyst/components/content-studio/TargetPicker.tsx',
  'features/catalyst/components/calendar/CalendarView.tsx',
]

describe('content and calendar brand', () => {
  it.each(FILES)('%s reads the brand from the address bar', file => {
    const source = readFileSync(join(process.cwd(), file), 'utf8')
    expect(source).toContain('useActiveProject')
    expect(source).not.toContain('useActiveRunSlug')
  })
})
