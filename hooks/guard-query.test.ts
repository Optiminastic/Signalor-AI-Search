import { QueryClient, QueryObserver } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'

import { GUARD_QUERY } from './guard-query'

/** Mounts a reader of the same lookup and waits for it to settle, as the guard and the page do. */
async function mount(client: QueryClient, queryFn: () => Promise<never>): Promise<void> {
  const observer = new QueryObserver(client, {
    queryKey: ['brands'],
    queryFn,
    retry: false,
    ...GUARD_QUERY,
  })
  const unsubscribe = observer.subscribe(() => undefined)
  await vi.waitFor(() => expect(observer.getCurrentResult().isFetching).toBe(false))
  unsubscribe()
}

describe('GUARD_QUERY', () => {
  it('asks a failing lookup once, however often the page mounts again', async () => {
    const queryFn = vi.fn(() => Promise.reject(new Error('down')))
    const client = new QueryClient()
    await mount(client, queryFn)
    await mount(client, queryFn)
    await mount(client, queryFn)
    expect(queryFn).toHaveBeenCalledTimes(1)
  })
})
