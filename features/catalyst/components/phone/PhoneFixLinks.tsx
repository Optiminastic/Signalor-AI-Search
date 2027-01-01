'use client'

import { useState } from 'react'

import { FIX_TILES, FIX_WORDS } from '@/features/catalyst/components/phone/phone-error-tones'
import { fixKind } from '@/features/catalyst/fix-kinds'
import { pagePath } from '@/features/catalyst/phone-fixes'
import type { Fix } from '@/lib/api/fixes'
import { ArrowUpRight } from '@/lib/icons'

const SHOWN = 3

function PageLink({ fix, url }: { fix: Fix; url: string }): JSX.Element {
  const { icon: Icon, reason } = fixKind(fix.kind)
  return (
    <li className="border-t border-[var(--cat-border)]">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 py-3 active:bg-[var(--cat-hover)]"
      >
        <span
          className={`grid size-[38px] shrink-0 place-items-center rounded-[11px] ${FIX_TILES[fix.severity]}`}
        >
          <Icon size={20} stroke={2} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[15.5px] leading-snug font-medium [overflow-wrap:anywhere]">
            {pagePath(url)}
          </span>
          {reason && (
            <span className={`block text-[13.5px] font-medium ${FIX_WORDS[fix.severity]}`}>
              {reason}
            </span>
          )}
        </span>
        <ArrowUpRight size={18} className="shrink-0 text-[var(--cat-ink-3)]" aria-hidden />
        <span className="sr-only">Opens in a new tab</span>
      </a>
    </li>
  )
}

/** The proof: the pages with the problem, each with an icon and words for what is wrong. */
export function PhoneFixLinks({ fix }: { fix: Fix }): JSX.Element | null {
  const [all, setAll] = useState(false)
  if (fix.pages.length === 0) return null
  const pages = all ? fix.pages : fix.pages.slice(0, SHOWN)
  const canOpen = fix.pages.length - pages.length
  const left = fix.pages_total - fix.pages.length
  return (
    <>
      <ul className="mt-3.5">
        {pages.map(url => (
          <PageLink key={url} fix={fix} url={url} />
        ))}
      </ul>
      {canOpen > 0 && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="text-primary-ink h-11 w-full border-t border-[var(--cat-border)] text-left text-[15px] font-semibold"
        >
          Show {canOpen} more
        </button>
      )}
      {canOpen === 0 && left > 0 && (
        <p className="border-t border-[var(--cat-border)] pt-3 text-[14px] text-[var(--cat-ink-3)]">
          and {left} more {left === 1 ? 'page' : 'pages'}
        </p>
      )}
    </>
  )
}
