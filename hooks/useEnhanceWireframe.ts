'use client'

import { useMutation, type UseMutationResult } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { enhanceWireframe } from '@/lib/api/content-wireframe'

/** Upload an Excel wireframe and receive it back, rewritten. */
export function useEnhanceWireframe(): UseMutationResult<Blob, Error, File> {
  const { email, slug } = useActiveProject()
  return useMutation({
    mutationFn: (file: File) => enhanceWireframe(slug as string, email as string, file),
  })
}
