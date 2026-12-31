import { useEffect, useState } from 'react'

import { PHONE_QUERY } from '@/lib/phone-query'

/**
 * Whether to draw the phone version. Decided once when the page opens, so turning the phone
 * or resizing the window can't swap the layout and lose what was typed. Null until known.
 */
export function usePhoneLayout(): boolean | null {
  const [phone, setPhone] = useState<boolean | null>(null)
  useEffect(() => setPhone(window.matchMedia(PHONE_QUERY).matches), [])
  return phone
}
