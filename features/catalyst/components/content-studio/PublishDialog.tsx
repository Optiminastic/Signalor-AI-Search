'use client'

import { useState } from 'react'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { DataState } from '@/features/catalyst/components/DataState'
import { studioErrorMessage, usePublish, usePublishTargets } from '@/hooks/useContentStudio'
import type { ArticleDetail, Platform, PublishMode, PublishTarget } from '@/lib/api/content-studio'

import { DialogFooter } from './DialogFooter'
import { ModePicker } from './ModePicker'
import { TargetPicker } from './TargetPicker'

interface PublishDialogProps {
  slug: string
  article: ArticleDetail
  onClose: () => void
}

const SUBMIT: Record<PublishMode, string> = {
  draft: 'Send draft',
  live: 'Publish now',
  scheduled: 'Schedule',
}
const ISSUES = 'The check found issues, so only a draft can be sent. Fix them to publish directly.'
const HEADER = <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">Publish article</h2>

function Section({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[12px] font-semibold text-[var(--cat-ink-2)]">{title}</p>
      {children}
    </div>
  )
}

interface PublishForm {
  targets: ReturnType<typeof usePublishTargets>
  send: ReturnType<typeof usePublish>
  list: PublishTarget[]
  chosen: PublishTarget | undefined
  mode: PublishMode
  setMode: (mode: PublishMode) => void
  when: string
  setWhen: (when: string) => void
  setPlatform: (platform: Platform) => void
  submit: () => void
  ready: boolean
}

function usePublishForm(slug: string, article: ArticleDetail, onClose: () => void): PublishForm {
  const targets = usePublishTargets(slug)
  const send = usePublish(slug, article.id)
  const [platform, setPlatform] = useState<Platform | null>(null)
  const [mode, setMode] = useState<PublishMode>('draft')
  const [when, setWhen] = useState('')
  const list = targets.data ?? []
  const chosen = list.find(t => t.platform === platform) ?? list.find(t => t.connected)
  const submit = (): void => {
    if (!chosen) return
    const publish_at = mode === 'scheduled' && when ? new Date(when).toISOString() : undefined
    send.mutate({ platform: chosen.platform, mode, publish_at }, { onSuccess: onClose })
  }
  const ready = Boolean(chosen?.connected) && (mode !== 'scheduled' || Boolean(when))
  return { targets, send, list, chosen, mode, setMode, when, setWhen, setPlatform, submit, ready }
}

/** Pick a connected site and how to publish; a draft is the default. */
export function PublishDialog({ slug, article, onClose }: PublishDialogProps): JSX.Element {
  const f = usePublishForm(slug, article, onClose)
  const canGoLive = article.check_passed !== false
  return (
    <CenterDialog label="Publish article" onClose={onClose} header={HEADER}>
      <DataState isLoading={f.targets.isLoading} isError={f.targets.isError}>
        <div className="flex flex-col gap-5 px-5 pb-5">
          <Section title="Where">
            <TargetPicker
              targets={f.list}
              value={f.chosen?.platform ?? null}
              onChange={f.setPlatform}
            />
          </Section>
          <Section title="How">
            <ModePicker
              mode={f.mode}
              when={f.when}
              canSchedule={Boolean(f.chosen?.can_schedule)}
              canGoLive={canGoLive}
              onMode={f.setMode}
              onWhen={f.setWhen}
            />
            {canGoLive ? null : (
              <p className="text-[12px] text-amber-700 dark:text-amber-300">{ISSUES}</p>
            )}
          </Section>
        </div>
      </DataState>
      <DialogFooter
        label={SUBMIT[f.mode]}
        busy={f.send.isPending}
        error={f.send.isError ? studioErrorMessage(f.send.error) : ''}
        disabled={!f.ready}
        onCancel={onClose}
        onSubmit={f.submit}
      />
    </CenterDialog>
  )
}
