import { redirect } from 'next/navigation'

/** Brand settings moved into Settings → Brands → General. */
export default async function BrandSettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<never> {
  const { slug } = await params
  redirect(`/settings/brands/${slug}/general`)
}
