'use client'

import { toast } from 'sonner'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { draftErrorMessage, usePushToWordpress } from '@/hooks/useContentDrafts'
import type { ContentDraft } from '@/lib/api/content-drafts'
import { ExternalLink, Send } from '@/lib/icons'

interface WordPressPushProps {
  draft: ContentDraft
  /** True while there are unsaved edits: they would not be in what WordPress receives. */
  dirty: boolean
}

/** Sends the saved page to the brand's WordPress as a draft post; it is never made live from here. */
export function WordPressPush({ draft, dirty }: WordPressPushProps): JSX.Element {
  const push = usePushToWordpress(draft.id)
  const sent = draft.cms_edit_url !== ''
  const send = (): void =>
    push.mutate(undefined, {
      onSuccess: () => toast.success('Sent to WordPress as a draft.'),
      onError: err => toast.error(draftErrorMessage(err, 'Could not send the page to WordPress.')),
    })
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-[var(--cat-border)] pt-3">
      <PrimaryButton icon={Send} onClick={send} disabled={dirty || push.isPending}>
        {sent ? 'Send again' : 'Send to WordPress'}
      </PrimaryButton>
      {dirty && <span className="text-[12px] text-[#8a5a00]">Save your edits first.</span>}
      {sent && !dirty && (
        <a
          href={draft.cms_edit_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#c53f34] underline underline-offset-2"
        >
          Open the draft in WordPress
          <ExternalLink size={12} />
        </a>
      )}
      {!sent && !dirty && (
        <span className="text-[12px] text-[var(--cat-ink-3)]">
          It lands as a draft, so you review it in WordPress before it goes live.
        </span>
      )}
    </div>
  )
}
