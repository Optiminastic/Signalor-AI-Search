import type { Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { GREEN } from '@/features/catalyst/constants'
import type {
  BusinessDraft,
  BusinessListing,
  BusinessPhoto,
} from '@/lib/api/agent-mode-business-profile'

/**
 * How complete the brand's Google Business listing is: one line per detail, filled
 * in or not, counted from the listing Google shows or from the owner's draft.
 * Pure, so the counts are unit tested.
 */

/** One detail of a listing, and whether it is filled in. */
export interface CheckItem {
  key: string
  label: string
  done: boolean
}

const filled = (text: string): boolean => text.trim().length > 0

export interface DraftState {
  draft: BusinessDraft
  photos: BusinessPhoto[]
  /** Photo uploads are switched on for the account; photos only count when they are. */
  photosEnabled: boolean
}

function photoItems(photos: BusinessPhoto[]): CheckItem[] {
  const has = (kind: BusinessPhoto['kind']): boolean => photos.some(photo => photo.kind === kind)
  return [
    { key: 'logo', label: 'Logo', done: has('logo') },
    { key: 'cover', label: 'Cover photo', done: has('cover') },
  ]
}

/** The details of a new listing, in the form's order. */
export function draftChecklist({ draft, photos, photosEnabled }: DraftState): CheckItem[] {
  const place = draft.hideAddress
    ? { key: 'service_area', label: 'Areas you serve', done: filled(draft.serviceArea) }
    : { key: 'address', label: 'Address', done: filled(draft.address) }
  return [
    { key: 'name', label: 'Business name', done: filled(draft.name) },
    { key: 'category', label: 'Main category', done: filled(draft.primaryCategory) },
    place,
    { key: 'phone', label: 'Phone', done: filled(draft.phone) },
    { key: 'website', label: 'Website', done: filled(draft.website) },
    { key: 'hours', label: 'Opening hours', done: Object.values(draft.hours).some(filled) },
    { key: 'description', label: 'Description', done: filled(draft.description) },
    ...(photosEnabled ? photoItems(photos) : []),
  ]
}

/** The details the last check read from the listing Google shows. */
export function listingChecklist(listing: BusinessListing): CheckItem[] {
  return [
    { key: 'name', label: 'Business name', done: filled(listing.name) },
    { key: 'category', label: 'Category', done: filled(listing.category) },
    { key: 'address', label: 'Address', done: filled(listing.address) },
    { key: 'phone', label: 'Phone', done: filled(listing.phone) },
    { key: 'website', label: 'Website', done: filled(listing.website) },
    { key: 'reviews', label: 'Customer reviews', done: (listing.reviews ?? 0) > 0 },
  ]
}

/** A checklist as two slices, filled first, for the tick meter and its percentage. */
export function completeness(items: CheckItem[]): Slice[] {
  const done = items.filter(item => item.done).length
  return [
    { key: 'done', label: 'Filled in', count: done, color: GREEN },
    { key: 'missing', label: 'Missing', count: items.length - done, color: 'var(--cat-hover)' },
  ]
}
