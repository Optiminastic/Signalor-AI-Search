import { redirect } from 'next/navigation'

interface RedditRedirectProps {
  params: Promise<{ slug: string }>
}

/** Old link: Reddit now lives under Social. */
export default async function RedditRedirect({ params }: RedditRedirectProps): Promise<never> {
  const { slug } = await params
  redirect(`/dashboard/${encodeURIComponent(slug)}/socials?view=reddit`)
}
