import { AiBotsList } from '@/features/catalyst/components/crawlers/AiBotsList'
import { DataState } from '@/features/catalyst/components/DataState'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useGeoPillars } from '@/hooks/useGeoPillars'

/** What each AI bot got when we visited the homepage as it, from the latest analysis. */
export function BotResults(): JSX.Element {
  const { slug } = useActiveProject()
  const { data, isLoading, isError } = useGeoPillars(slug)
  return (
    <DataState
      isLoading={isLoading}
      isError={isError}
      isEmpty={!data?.bots.length}
      emptyTitle="Not tested yet"
      emptyHint="Run a new analysis and we will visit your homepage as each AI bot."
    >
      <AiBotsList bots={data?.bots ?? []} showStatus />
    </DataState>
  )
}
