'use client'

import type { ChangeEvent } from 'react'
import { toast } from 'sonner'

import { draftErrorMessage } from '@/hooks/useContentDrafts'
import { useEnhanceWireframe } from '@/hooks/useEnhanceWireframe'

interface UseWireframePickResult {
  pending: boolean
  onPick: (event: ChangeEvent<HTMLInputElement>) => void
}

function saveFile(name: string, blob: Blob): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

function enhancedName(original: string): string {
  return `${original.replace(/\.xlsx$/i, '')}-enhanced.xlsx`
}

/** Handles a picked wireframe: enhance it, download the result, tell the person how it went. */
export function useWireframePick(): UseWireframePickResult {
  const enhance = useEnhanceWireframe()
  const onPick = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    enhance.mutate(file, {
      onSuccess: blob => {
        saveFile(enhancedName(file.name), blob)
        toast.success('Your enhanced wireframe is downloaded.')
      },
      onError: err => toast.error(draftErrorMessage(err, 'Could not enhance this wireframe.')),
    })
  }
  return { pending: enhance.isPending, onPick }
}
