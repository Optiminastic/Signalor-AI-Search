import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

/** A prompt where no AI answer names the brand is a gap a new page can close. */
export function needsDraftPage(prompt: Pick<TrackedPrompt, 'visibility'>): boolean {
  return prompt.visibility === 0
}

/** Where a freshly started draft opens: Content Studio's Drafts tab. */
export function draftPagePath(brandPath: (sub?: string) => string, draftId: number): string {
  return brandPath(`optimisation?tab=drafts&draft=${draftId}`)
}
