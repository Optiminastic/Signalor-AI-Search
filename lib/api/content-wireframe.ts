import { apiPostFormForBlob } from './client'

const email = (value: string): string => value.trim().toLowerCase()

/**
 * Upload a pre-launch Excel wireframe (a Section and a Copy column) and get the same
 * workbook back with the copy rewritten in place. Backed by
 * `/api/analyzer/runs/s/<slug>/content/wireframe/`.
 */
export function enhanceWireframe(slug: string, userEmail: string, file: File): Promise<Blob> {
  const form = new FormData()
  form.append('email', email(userEmail))
  form.append('file', file, file.name)
  return apiPostFormForBlob(`/api/analyzer/runs/s/${slug}/content/wireframe/`, form)
}
