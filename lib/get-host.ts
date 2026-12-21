import { GET_HOSTS } from '@/features/get/constants'

/** True when the request host is one of the purchase-page hosts (port ignored). */
export function isGetHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false
  const host = hostHeader.split(':')[0]?.toLowerCase() ?? ''
  return (GET_HOSTS as readonly string[]).includes(host)
}
