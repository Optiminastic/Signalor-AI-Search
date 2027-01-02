'use client'

import { useRouter } from 'next/navigation'

import { PhoneBrandRow } from '@/features/catalyst/components/phone/PhoneBrandRow'
import { PhoneSidebar } from '@/features/catalyst/components/phone/PhoneSidebar'
import { useActiveProject } from '@/hooks/useActiveProject'

interface PhoneBrandsProps {
  open: boolean
  onClose: () => void
}

/** Every brand on the account, to switch between them (agencies have several). */
export function PhoneBrands({ open, onClose }: PhoneBrandsProps): JSX.Element {
  const { projects, activeOrg, select } = useActiveProject()
  const router = useRouter()
  const choose = (id: number, slug: string | undefined): void => {
    onClose()
    if (id === activeOrg?.id || !slug) return
    select(id)
    router.push(`/dashboard/${slug}`)
  }
  return (
    <PhoneSidebar side="left" open={open} title="Your brands" onClose={onClose}>
      <p className="px-1 pt-4 pb-1 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase">
        Switch brand
      </p>
      <ul className="overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3">
        {projects.map(p => (
          <PhoneBrandRow
            key={p.id}
            name={p.name}
            url={p.url}
            current={p.id === activeOrg?.id}
            onChoose={() => choose(p.id, p.slug)}
          />
        ))}
      </ul>
    </PhoneSidebar>
  )
}
