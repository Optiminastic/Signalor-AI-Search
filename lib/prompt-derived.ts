import type { QueryClient } from '@tanstack/react-query'

/**
 * Queries computed from a brand's tracked prompts: the Overview numbers, the prompt
 * coverage, the leaderboard and the cited sites. They go stale whenever a prompt is
 * added, rechecked or removed, and again when its engine answers arrive.
 * (The prompt list itself is not here; whoever changed it refreshes it.)
 */
const PROMPT_DERIVED = [
  'overview-kpis',
  'overview',
  'prompt-coverage',
  'domains',
  'cited-domains',
  'cited-urls',
] as const

export function invalidatePromptDerived(
  queryClient: Pick<QueryClient, 'invalidateQueries'>,
  slug: string,
): void {
  for (const name of PROMPT_DERIVED) {
    void queryClient.invalidateQueries({ queryKey: ['catalyst', name, slug] })
  }
}

/** The list was waiting on engine answers and now has them all. */
export function answersJustLanded(wasPending: boolean | undefined, isPending: boolean): boolean {
  return wasPending === true && !isPending
}
