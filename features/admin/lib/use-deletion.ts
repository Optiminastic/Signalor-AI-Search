'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState, useTransition } from 'react'

import { deletionStateAction } from './delete-user-action'
import type { Deletion } from './types'

const CHECK_EVERY_MS = 2500

interface DeletionProgress {
  deleting: boolean
  error: string
  begin: () => void
}

/** Follow one account's delete until it ends, then reload the list so its row goes. */
export function useDeletion(email: string, saved: Deletion | null): DeletionProgress {
  const router = useRouter()
  const [deleting, setDeleting] = useState(saved?.state === 'running')
  const [error, setError] = useState(saved?.state === 'failed' ? saved.error : '')
  const [reloading, startReload] = useTransition()

  useEffect(() => {
    if (!deleting) return
    let stopped = false
    let timer: number | undefined
    const check = async (): Promise<void> => {
      const now = await deletionStateAction(email).catch(() => null)
      if (stopped) return
      if (!now || now.state === 'running') {
        timer = window.setTimeout(() => void check(), CHECK_EVERY_MS)
        return
      }
      if (now.state === 'failed') {
        setError(now.error)
        setDeleting(false)
        return
      }
      startReload(() => {
        router.refresh()
        setDeleting(false)
      })
    }
    timer = window.setTimeout(() => void check(), CHECK_EVERY_MS)
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }, [deleting, email, router])

  const begin = useCallback((): void => {
    setError('')
    setDeleting(true)
  }, [])
  return { deleting: deleting || reloading, error, begin }
}
