import { redirect } from 'next/navigation'

interface OptimisationPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** The query `/content` understands, carried over from an old Content Studio link. */
function contentQuery(q: Record<string, string | string[] | undefined>): string {
  const one = (key: string): string => {
    const value = q[key]
    return typeof value === 'string' ? value : ''
  }
  const out = new URLSearchParams()
  if (/^\d+$/.test(one('draft'))) out.set('article', one('draft'))
  else if (/^\d+$/.test(one('action'))) out.set('action', one('action'))
  if (one('page')) out.set('page', one('page'))
  if (/^\d+$/.test(one('fix'))) out.set('fix', one('fix'))
  const text = out.toString()
  return text ? `?${text}` : ''
}

/** The old three-tab Content Studio now lives on the one Content page. */
export default async function OptimisationPage({
  params,
  searchParams,
}: OptimisationPageProps): Promise<never> {
  const { slug } = await params
  redirect(`/dashboard/${encodeURIComponent(slug)}/content${contentQuery(await searchParams)}`)
}
