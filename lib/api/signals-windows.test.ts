import { afterEach, describe, expect, it, vi } from 'vitest'

import * as client from '@/lib/api/client'
import { getActionWindows } from '@/lib/api/signals'

describe('getActionWindows', () => {
  afterEach(() => vi.restoreAllMocks())

  it('encodes the action id and maps the windows to numbers', async () => {
    const get = vi.spyOn(client, 'apiGet').mockResolvedValue({
      windows: [
        {
          signal: 'AI crawler requests to your site / day',
          baseline: 0.3,
          after: { '7': 3, '14': 2.5, '30': null, '90': null },
        },
      ],
    })
    const rows = await getActionWindows('run-slug', 'growth_task:12')
    expect(get).toHaveBeenCalledWith(
      '/api/signals/runs/s/run-slug/actions/growth_task%3A12/windows/',
    )
    expect(rows).toEqual([
      {
        signal: 'AI crawler requests to your site / day',
        baseline: 0.3,
        after: { 7: 3, 14: 2.5, 30: null, 90: null },
      },
    ])
  })
})
