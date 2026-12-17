'use client'

import { CopyButton } from '@/features/catalyst/components/CopyButton'

interface WebhookSecretProps {
  secret: string
  onDone: () => void
}

/** A webhook's signing secret, shown once right after it's connected. */
export function WebhookSecret({ secret, onDone }: WebhookSecretProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-hover)]/40 p-3">
      <p className="text-[13px] font-semibold text-[var(--cat-ink)]">Webhook connected</p>
      <p className="text-[12.5px] text-[var(--cat-ink-2)]">
        Copy this signing secret now; it won&apos;t be shown again. Each request carries an
        X-Signalor-Signature header: t=time,v1=HMAC-SHA256 of &quot;time.body&quot; with this
        secret.
      </p>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-md border border-[var(--cat-control-border)] px-2 py-1.5 text-[12px]">
          {secret}
        </code>
        <CopyButton text={secret} label="Copy secret" />
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onDone}
          className="inline-flex h-[34px] cursor-pointer items-center rounded-md bg-[#e04a3d] px-3 text-[13px] font-semibold text-white hover:bg-[#c93e32]"
        >
          Done
        </button>
      </div>
    </div>
  )
}
