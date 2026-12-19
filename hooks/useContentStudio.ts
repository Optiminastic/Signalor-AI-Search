'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError } from '@/lib/api/client'
import {
  checkPublication,
  connectBlog,
  createArticle,
  createTemplate,
  decideProposedEdit,
  deleteArticle,
  deleteTemplate,
  disconnectBlog,
  getArticle,
  getArticles,
  getPublications,
  getPublishTargets,
  getTemplates,
  publishArticle,
  saveArticle,
  updateTemplate,
  type ArticleDetail,
  type ArticleSettings,
  type ArticleSummary,
  type ArticleTemplate,
  type ArticleTemplates,
  type BlogConnection,
  type ConnectedBlog,
  type KeyedPlatform,
  type NewArticle,
  type Publication,
  type PublishRequest,
  type PublishTarget,
} from '@/lib/api/content-studio'

const KEY = ['catalyst', 'content-studio'] as const
const POLL_MS = 4000

const busy = (status: string): boolean =>
  status === 'queued' || status === 'generating' || status === 'sending'

export function useArticles(slug: string | null) {
  return useQuery<ArticleSummary[]>({
    queryKey: [...KEY, 'articles', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getArticles(slug as string),
    refetchInterval: q => (q.state.data?.some(a => busy(a.status)) ? POLL_MS : false),
  })
}

export function useArticle(slug: string | null, id: number | null) {
  return useQuery<ArticleDetail>({
    queryKey: [...KEY, 'article', slug ?? '', id ?? 0],
    enabled: Boolean(slug && id),
    queryFn: () => getArticle(slug as string, id as number),
    refetchInterval: q => {
      const d = q.state.data
      const pending =
        d &&
        (busy(d.status) ||
          d.translations.some(t => busy(t.status)) ||
          d.publications.some(p => busy(p.status)))
      return pending ? POLL_MS : false
    },
  })
}

export function useTemplates(slug: string | null) {
  return useQuery<ArticleTemplates>({
    queryKey: [...KEY, 'templates', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getTemplates(slug as string),
  })
}

function useRefresh(): () => void {
  const client = useQueryClient()
  return () => void client.invalidateQueries({ queryKey: KEY })
}

export function useCreateArticle(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<ArticleDetail, unknown, NewArticle>({
    mutationFn: body => createArticle(slug as string, body),
    onSuccess: refresh,
  })
}

export function useSaveArticle(slug: string | null, id: number) {
  const refresh = useRefresh()
  return useMutation<ArticleDetail, unknown, { title?: string; markdown?: string }>({
    mutationFn: body => saveArticle(slug as string, id, body),
    onSuccess: refresh,
  })
}

export function useDeleteArticle(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<void, unknown, number>({
    mutationFn: id => deleteArticle(slug as string, id),
    onSuccess: refresh,
  })
}

interface TemplateSave {
  id?: number
  name: string
  settings: ArticleSettings
}

export function useSaveTemplate(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<ArticleTemplate, unknown, TemplateSave>({
    mutationFn: ({ id, ...body }) =>
      id ? updateTemplate(slug as string, id, body) : createTemplate(slug as string, body),
    onSuccess: refresh,
  })
}

export function useDeleteTemplate(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<void, unknown, number>({
    mutationFn: id => deleteTemplate(slug as string, id),
    onSuccess: refresh,
  })
}

export function usePublishTargets(slug: string | null) {
  return useQuery<PublishTarget[]>({
    queryKey: [...KEY, 'targets', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getPublishTargets(slug as string),
  })
}

export function useConnectBlog(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<ConnectedBlog, unknown, BlogConnection>({
    mutationFn: body => connectBlog(slug as string, body),
    onSuccess: refresh,
  })
}

export function useDisconnectBlog(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<void, unknown, KeyedPlatform>({
    mutationFn: platform => disconnectBlog(slug as string, platform),
    onSuccess: refresh,
  })
}

export function usePublications(slug: string | null) {
  return useQuery<Publication[]>({
    queryKey: [...KEY, 'publications', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getPublications(slug as string),
    refetchInterval: q => (q.state.data?.some(p => busy(p.status)) ? POLL_MS : false),
  })
}

export function usePublish(slug: string | null, articleId: number) {
  const refresh = useRefresh()
  return useMutation<Publication, unknown, PublishRequest>({
    mutationFn: body => publishArticle(slug as string, articleId, body),
    onSuccess: refresh,
  })
}

export function useCheckLive(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<Publication, unknown, number>({
    mutationFn: id => checkPublication(slug as string, id),
    onSuccess: refresh,
  })
}

/** The backend's sentence for a failed request, or a plain fallback. */
export function studioErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const detail = (error.data as { detail?: unknown } | undefined)?.detail
    if (typeof detail === 'string' && detail) return detail
  }
  return 'Something went wrong. Try again.'
}

/** Keep or discard the Agent's pending edit; refreshes the article either way. */
export function useDecideProposedEdit(slug: string | null, articleId: number) {
  const refresh = useRefresh()
  return useMutation<ArticleDetail, unknown, { id: string; keep: boolean }>({
    mutationFn: edit => decideProposedEdit(slug as string, articleId, edit),
    onSettled: refresh,
  })
}
