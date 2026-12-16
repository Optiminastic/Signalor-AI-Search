'use client'

import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { usePublications } from '@/hooks/useContentStudio'

import { PublicationRow } from './PublicationRow'

interface PublicationsPanelProps {
  slug: string | null
}

/** Every send of every article to the brand's sites, newest first. */
export function PublicationsPanel({ slug }: PublicationsPanelProps): JSX.Element {
  const { data = [], isLoading, isError } = usePublications(slug)
  return (
    <DataState
      isLoading={isLoading || !slug}
      isError={isError}
      isEmpty={!data.length}
      emptyTitle="Nothing published yet"
      emptyHint="Open an article and click Publish to send it to WordPress, Shopify or GitHub."
    >
      <Card className="px-4 py-1">
        {data.map(p => (
          <PublicationRow key={p.id} slug={slug ?? ''} publication={p} showTitle />
        ))}
      </Card>
    </DataState>
  )
}
