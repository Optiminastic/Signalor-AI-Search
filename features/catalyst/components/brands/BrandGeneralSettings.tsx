'use client'

import { useState } from 'react'

import type { Brand } from '@/features/catalyst/brands-data'
import { BrandGeneralForm } from '@/features/catalyst/components/brands/BrandGeneralForm'
import { ReanalysePrompt } from '@/features/catalyst/components/brands/ReanalysePrompt'

interface BrandGeneralSettingsProps {
  brand: Brand
}

/**
 * Name and website, plus the "Analyse now?" prompt after the website changes.
 * The prompt lives outside the form because the form is re-created with the
 * saved values, which would otherwise lose it.
 */
export function BrandGeneralSettings({ brand }: BrandGeneralSettingsProps): JSX.Element {
  const [newSite, setNewSite] = useState<string | null>(null)
  return (
    <>
      <BrandGeneralForm
        key={`${brand.name}|${brand.url}`}
        brand={brand}
        onWebsiteChanged={setNewSite}
      />
      {newSite && (
        <ReanalysePrompt brand={brand} url={newSite} onDismiss={() => setNewSite(null)} />
      )}
    </>
  )
}
