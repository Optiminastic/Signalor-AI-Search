import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

/** A prompt where no AI answer names the brand is a gap a new page can close. */
export function needsDraftPage(prompt: Pick<TrackedPrompt, 'visibility'>): boolean {
  return prompt.visibility === 0
}

/** Where a freshly started draft opens: the article on the Content page. */
export function draftPagePath(brandPath: (sub?: string) => string, draftId: number): string {
  return brandPath(`content?article=${draftId}`)
}
