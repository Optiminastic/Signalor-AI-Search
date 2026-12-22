import { redirect } from 'next/navigation'

import { PROMPT_PARAM } from '@/features/catalyst/constants'

// Prompt Tracking is now a tab inside Visibility (Monitoring). Keep this route
// working by redirecting to the consolidated tabbed page for this brand.
// `?prompt=<id>` links (older tasks and bookmarks) go to that prompt's own page.
export default async function PromptTrackerRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<never> {
  const { slug } = await params
  const promptId = Number((await searchParams)[PROMPT_PARAM])
  if (Number.isInteger(promptId) && promptId > 0) {
    redirect(`/dashboard/${slug}/prompt-tracker/${promptId}`)
  }
  redirect(`/dashboard/${slug}/visibility?tab=prompts`)
}
