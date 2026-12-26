import type { ReactNode } from 'react'

import { BrandSettingsFrame } from '@/features/catalyst/components/settings/BrandSettingsFrame'

export default function BrandSettingsLayout({ children }: { children: ReactNode }): JSX.Element {
  return <BrandSettingsFrame>{children}</BrandSettingsFrame>
}
