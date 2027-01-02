'use client'

import { useSearchParams } from 'next/navigation'

import { PhoneDashboard } from '@/features/catalyst/components/phone/PhoneDashboard'
import { PhoneFixPage } from '@/features/catalyst/components/phone/PhoneFixPage'
import { fixGroupText } from '@/features/catalyst/phone-fixes'

/** The dashboard's address: its tabs, or one of the lists of fixes opened from there. */
export function PhoneHome(): JSX.Element {
  const text = fixGroupText(useSearchParams().get('show'))
  return text ? <PhoneFixPage key={text.key} text={text} /> : <PhoneDashboard />
}
