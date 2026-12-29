'use client'

import { useEffect, useRef, useState } from 'react'

import type { CrawlProgress, SitemapResult } from '@/features/site/lib/sitemap/types'
import { generateSitemap } from '@/services/sitemap-generator.service'

export type GeneratorState =
  | { kind: 'idle' }
  | { kind: 'running'; progress: CrawlProgress | null }
  | { kind: 'done'; data: SitemapResult }
  | { kind: 'error'; message: string }

interface SitemapGenerator {
  state: GeneratorState
  run: (url: string) => Promise<void>
  stop: () => void
}

/** Runs one crawl at a time; leaving the page ends it. */
export function useSitemapGenerator(): SitemapGenerator {
  const [state, setState] = useState<GeneratorState>({ kind: 'idle' })
  const stopped = useRef(false)
  const left = useRef(false)

  useEffect(() => {
    left.current = false
    return () => {
      left.current = true
    }
  }, [])

  async function run(url: string): Promise<void> {
    stopped.current = false
    setState({ kind: 'running', progress: null })
    const outcome = await generateSitemap(url, {
      onProgress: progress => {
        if (!left.current) setState({ kind: 'running', progress })
      },
      shouldStop: () => stopped.current || left.current,
    })
    if (left.current) return
    setState(
      outcome.ok ? { kind: 'done', data: outcome.data } : { kind: 'error', message: outcome.error },
    )
  }

  return {
    state,
    run,
    stop: () => {
      stopped.current = true
    },
  }
}
