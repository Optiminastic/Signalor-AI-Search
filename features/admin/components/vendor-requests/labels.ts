import type { VendorRequestState, VendorWorkItemRow } from '@/features/admin/lib/types'

type Tone = 'neutral' | 'good' | 'warn' | 'bad' | 'brand'

export const REQUEST_STATE: Record<VendorRequestState, { label: string; tone: Tone }> = {
  open: { label: 'Open', tone: 'brand' },
  closed: { label: 'Closed', tone: 'good' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  expired: { label: 'Link expired', tone: 'warn' },
}

export const VENDOR_STATUS: Record<
  VendorWorkItemRow['vendor_status'],
  { label: string; tone: Tone }
> = {
  '': { label: 'Not started', tone: 'neutral' },
  in_progress: { label: 'In progress', tone: 'warn' },
  published: { label: 'Published', tone: 'good' },
  cannot_do: { label: "Can't do", tone: 'bad' },
}

export const CHECK: Record<VendorWorkItemRow['check_status'], { label: string; tone: Tone }> = {
  not_checked: { label: 'Not checked', tone: 'neutral' },
  checking: { label: 'Checking…', tone: 'neutral' },
  found: { label: 'Link verified', tone: 'good' },
  wrong_rel: { label: 'Wrong link type', tone: 'warn' },
  not_found: { label: 'Link not found', tone: 'bad' },
  error: { label: "Couldn't open page", tone: 'warn' },
}

export const REVIEW: Record<VendorWorkItemRow['review'], { label: string; tone: Tone }> = {
  pending: { label: 'Waiting for review', tone: 'neutral' },
  approved: { label: 'Approved', tone: 'good' },
  sent_back: { label: 'Sent back', tone: 'warn' },
}
