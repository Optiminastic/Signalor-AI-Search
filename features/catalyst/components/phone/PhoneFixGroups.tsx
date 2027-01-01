'use client'

import Link from 'next/link'

import { Bone } from '@/features/catalyst/components/Bone'
import { FIX_GROUP_TEXTS, fixGroup, type FixGroupText } from '@/features/catalyst/phone-fixes'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { FixGroupKey, FixList } from '@/lib/api/fixes'
import { AlertTriangle, ChevronRight, Link2, MessageSquare, type LucideIcon } from '@/lib/icons'

const ICONS: Record<FixGroupKey, LucideIcon> = {
  on_page: AlertTriangle,
  off_page: Link2,
  content: MessageSquare,
}

function Row({ text, count }: { text: FixGroupText; count: number | undefined }): JSX.Element {
  const Icon = ICONS[text.key]
  const brandPath = useBrandPath()
  return (
    <li className="border-b border-[var(--cat-border)] last:border-0">
      <Link href={`${brandPath()}?show=${text.show}`} className="flex items-center gap-3.5 py-3.5">
        <span className="bg-primary/10 text-primary-ink grid size-11 shrink-0 place-items-center rounded-xl">
          <Icon size={20} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-semibold">{text.label}</span>
          <span className="block text-[14px] leading-snug text-[var(--cat-ink-3)]">
            {text.hint}
          </span>
        </span>
        {count === undefined ? (
          <Bone className="h-6 w-6" />
        ) : (
          <span className="text-[21px] font-semibold tabular-nums">{count}</span>
        )}
        <ChevronRight size={18} className="shrink-0 text-[var(--cat-ink-3)]" aria-hidden />
      </Link>
    </li>
  )
}

/** The three lists of fixes, each with how many it holds. */
export function PhoneFixGroups({ fixes }: { fixes: FixList | undefined }): JSX.Element {
  return (
    <section
      aria-labelledby="phone-fix-groups"
      className="mx-3.5 mb-3 rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-[18px] pt-5 pb-1.5"
    >
      <h2 id="phone-fix-groups" className="text-[18px] leading-tight font-semibold tracking-tight">
        How to fix them
      </h2>
      <p className="mt-1 mb-1 text-[13px] text-[var(--cat-ink-3)]">
        {fixes?.ready === false ? 'Still preparing your fixes' : 'Pick one to see the list'}
      </p>
      <ul>
        {FIX_GROUP_TEXTS.map(text => (
          <Row key={text.key} text={text} count={fixGroup(fixes, text.key)?.count} />
        ))}
      </ul>
    </section>
  )
}
