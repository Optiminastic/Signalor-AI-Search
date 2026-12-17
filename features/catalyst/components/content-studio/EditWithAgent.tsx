'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { useActiveProject } from '@/hooks/useActiveProject'
import { openArticleChat } from '@/lib/api/agent-mode-chat'
import { ApiError } from '@/lib/api/client'
import { Sparkles } from '@/lib/icons'
import { queryKeys } from '@/lib/query-keys'

interface EditWithAgentProps {
  articleId: number
}

function errorText(err: unknown): string {
  if (err instanceof ApiError && err.status === 404) return 'Start the Agent for this brand first.'
  return "Couldn't open the Agent. Try again."
}

const BUTTON =
  'inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-control-border)] px-3 text-[13px] font-semibold text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:cursor-wait disabled:opacity-60'

/** Opens this article's ongoing Agent chat (or a fresh one) to edit it by asking. */
export function EditWithAgent({ articleId }: EditWithAgentProps): JSX.Element | null {
  const { orgSlug } = useActiveProject()
  const router = useRouter()
  const client = useQueryClient()
  const open = useMutation({
    mutationFn: (fresh: boolean) => openArticleChat(orgSlug as string, articleId, fresh),
    onSuccess: async chat => {
      await client.invalidateQueries({ queryKey: queryKeys.agentMode.chats(orgSlug ?? '') })
      router.push(`/dashboard/${orgSlug}/agent-mode/${chat.id}`)
    },
  })
  if (!orgSlug) return null
  return (
    <span className="flex items-center gap-2">
      {open.isError ? (
        <span className="text-[12px] text-[#e04a3d]">{errorText(open.error)}</span>
      ) : null}
      <button
        type="button"
        disabled={open.isPending}
        onClick={() => open.mutate(true)}
        title="Start a new Agent chat about this article"
        className="cursor-pointer text-[12px] font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
      >
        New chat
      </button>
      <button
        type="button"
        disabled={open.isPending}
        onClick={() => open.mutate(false)}
        className={BUTTON}
      >
        <Sparkles size={14} className="text-[#e04a3d]" />
        {open.isPending ? 'Opening…' : 'Edit with Agent'}
      </button>
    </span>
  )
}
