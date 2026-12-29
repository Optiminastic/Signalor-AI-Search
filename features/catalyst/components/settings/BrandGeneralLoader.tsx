'use client'

import { useParams } from 'next/navigation'

import { BrandSettingsView } from '@/features/catalyst/components/brands/BrandSettingsView'
import { useBrands } from '@/hooks/useBrands'

/** The brand from the URL, for its General tab (the frame already handles loading and 404). */
export function BrandGeneralLoader(): JSX.Element | null {
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const brand = useBrands().data?.find(b => b.slug === slug)
  return brand ? <BrandSettingsView brand={brand} /> : null
}
