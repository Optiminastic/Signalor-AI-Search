import { redirect } from 'next/navigation'

/** The brand profile moved into Settings → Brands → Profile. */
export default async function BrandProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<never> {
  const { slug } = await params
  redirect(`/settings/brands/${slug}`)
}
