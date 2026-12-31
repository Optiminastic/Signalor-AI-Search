'use client'

import { useState } from 'react'

import { BrandLogo } from '@/components/onboarding/brand-logo'
import { Bone } from '@/features/catalyst/components/Bone'
import { PhoneBrands } from '@/features/catalyst/components/phone/PhoneBrands'
import { PhoneMenu } from '@/features/catalyst/components/phone/PhoneMenu'
import { useActiveProject } from '@/hooks/useActiveProject'
import { ChevronDown, Menu } from '@/lib/icons'

interface PhoneHeaderProps {
  /** The line under the brand, e.g. "Checked 31 Dec". */
  note?: string
}

interface BrandProps extends PhoneHeaderProps {
  /** Not known yet while the account loads. */
  org: ReturnType<typeof useActiveProject>['activeOrg']
  several: boolean
}

function Brand({ org, several, note }: BrandProps): JSX.Element {
  if (!org) {
    return (
      <>
        <Bone onPage className="size-9 rounded-lg" />
        <Bone onPage className="h-5 w-28" />
      </>
    )
  }
  return (
    <>
      <BrandLogo site={org.url ?? ''} name={org.name} />
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-[18px] leading-tight font-semibold tracking-tight">
          <span className="truncate">{org.name}</span>
          {several && <ChevronDown size={16} className="shrink-0" aria-hidden />}
        </span>
        {note && <span className="block text-[13px] text-[var(--cat-ink-2)]">{note}</span>}
      </span>
    </>
  )
}

/** The brand at the top (tap it to switch, when there are more) and the menu. */
export function PhoneHeader({ note }: PhoneHeaderProps): JSX.Element {
  const { activeOrg, projects } = useActiveProject()
  const [panel, setPanel] = useState<'menu' | 'brands' | null>(null)
  const several = projects.length > 1
  const brand = <Brand org={activeOrg} several={several} note={note} />
  return (
    <header className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-5">
      <h1 className="sr-only">{activeOrg?.name ?? 'Your brand'} dashboard</h1>
      {several ? (
        <button
          type="button"
          onClick={() => setPanel('brands')}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          {brand}
          <span className="sr-only">Switch brand</span>
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{brand}</div>
      )}
      <button
        type="button"
        aria-label="Open menu"
        onClick={() => setPanel('menu')}
        className="-mr-2 grid size-11 shrink-0 place-items-center"
      >
        <Menu size={24} strokeWidth={1.8} aria-hidden />
      </button>
      <PhoneMenu open={panel === 'menu'} onClose={() => setPanel(null)} />
      <PhoneBrands open={panel === 'brands'} onClose={() => setPanel(null)} />
    </header>
  )
}
