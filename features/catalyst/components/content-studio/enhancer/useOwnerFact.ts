'use client'

import { useMutation } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { saveOwnerFact } from '@/lib/api/content-sections'

export interface OwnerFactState {
  save: (text: string) => void
  saving: boolean
  saved: boolean
  error: string
}

/** Saves facts the agent asked for, so the next scan can fix what needed them. */
export function useOwnerFact(): OwnerFactState {
  const { slug, email } = useActiveProject()
  const mutation = useMutation({
    mutationFn: (text: string) => saveOwnerFact(slug ?? '', email ?? '', text),
  })
  return {
    save: text => mutation.mutate(text),
    saving: mutation.isPending,
    saved: mutation.isSuccess,
    error: mutation.isError ? "Couldn't save them. Try again." : '',
  }
}
