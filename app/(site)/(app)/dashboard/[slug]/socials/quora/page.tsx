import { redirect } from 'next/navigation'

interface QuoraRedirectProps {
  params: Promise<{ slug: string }>
}

/** Quora lives under Social. */
export default async function QuoraRedirect({ params }: QuoraRedirectProps): Promise<never> {
  const { slug } = await params
  redirect(`/dashboard/${encodeURIComponent(slug)}/socials?view=quora`)
}
