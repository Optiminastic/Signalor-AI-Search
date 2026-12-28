import { redirect } from 'next/navigation'

// The Sitemap tab was removed; its page list is covered by Website > AI readiness (the Site
// Audit's crawl). Keep this route working by sending it there.
export default async function SitemapRedirect({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<never> {
  const { slug } = await params
  redirect(`/dashboard/${slug}/visibility?tab=website&view=crawlers`)
}
