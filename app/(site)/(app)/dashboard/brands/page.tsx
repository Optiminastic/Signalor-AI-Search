import { redirect } from 'next/navigation'

/** Brands moved into Settings. */
export default function BrandsPage(): never {
  redirect('/settings/brands')
}
