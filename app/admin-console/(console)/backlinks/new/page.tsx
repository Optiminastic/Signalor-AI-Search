import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { BacklinkVendorForm } from '@/features/admin/components/BacklinkVendorForm'
import { PageHeader } from '@/features/admin/components/ui'

export const metadata = { title: 'Add vendor · Backlinks' }

export default function NewBacklinkVendorPage(): ReactNode {
  return (
    <div className="cat-rise max-w-[980px] space-y-5">
      <Link
        href="/backlinks"
        className="text-ink-2 hover:text-ink inline-flex items-center gap-1.5 text-[13px]"
      >
        <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
        All vendors
      </Link>
      <PageHeader
        title="Add a vendor"
        sub="A backlink vendor we buy from, and the domains it sells with our cost and the customer price."
      />
      <BacklinkVendorForm />
    </div>
  )
}
