'use client'

import { useEffect, useState } from 'react'

import { fetchPromptVolumes, type PromptVolumeRow } from '@/lib/api/onboarding-profile'

export interface PromptVolumes {
  market: string
  byPrompt: Map<string, PromptVolumeRow>
  loading: boolean
  /** False until the first numbers are in (or can't be had), so prompts and numbers show together. */
  ready: boolean
}

type VolumeState = Omit<PromptVolumes, 'ready'>

const EMPTY: VolumeState = { market: '', byPrompt: new Map(), loading: false }
/** A slow lookup must not hold up onboarding: after this the prompts show without numbers. */
const MAX_WAIT_MS = 25_000

/** The saved prompts still without a number, one per line ('' when none). */
export function unmeasured(prompts: string[], known: Map<string, PromptVolumeRow>): string {
  const texts = prompts.map(p => p.trim()).filter(p => p && !known.has(p))
  return [...new Set(texts)].join('\n')
}

/**
 * Monthly Google searches per prompt. Only prompts without a number are looked up, so
 * editing one asks for that one. A failed lookup shows no numbers and never blocks the step.
 */
export function usePromptVolumes(orgId: number | null, prompts: string[]): PromptVolumes {
  const [state, setState] = useState<VolumeState>(EMPTY)
  const [shown, setShown] = useState(false)
  const [failed, setFailed] = useState('')
  const wanted = unmeasured(prompts, state.byPrompt)

  useEffect(() => {
    if (!orgId || !wanted || wanted === failed) return
    let active = true
    setState(s => ({ ...s, loading: true }))
    fetchPromptVolumes(orgId, wanted.split('\n'))
      .then(({ market, volumes }) => {
        if (!active) return
        setState(s => ({
          market,
          byPrompt: new Map([...s.byPrompt, ...volumes.map(v => [v.prompt, v] as const)]),
          loading: false,
        }))
      })
      .catch(() => {
        if (!active) return
        setFailed(wanted)
        setState(s => ({ ...s, loading: false }))
      })
    return () => {
      active = false
    }
  }, [orgId, wanted, failed])

  const settled = !orgId || state.byPrompt.size > 0 || (failed !== '' && wanted === failed)
  const started = prompts.length > 0
  useEffect(() => {
    if (!started || shown) return
    if (settled) {
      setShown(true)
      return
    }
    const timer = setTimeout(() => setShown(true), MAX_WAIT_MS)
    return () => clearTimeout(timer)
  }, [started, shown, settled])

  return { ...state, ready: shown || (started && settled) }
}
