import Link from 'next/link'

import { formatDate } from '@/lib/format'
import { Plus } from '@/lib/icons'
import type { AccountProject } from '@/services/account.service'

import { DeleteProjectButton } from './delete-project-button'
import { SectionCard } from './section-card'
import { SectionEmpty, SectionUnavailable } from './section-state'

// Where a new brand is created (the switcher's "Create new brand" goes there too).
const NEW_BRAND_HREF = '/dashboard/brands'
const ADD_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition hover:bg-[var(--cat-hover)]'

function AddProject({ atCapacity }: { atCapacity: boolean }): JSX.Element {
  if (atCapacity) {
    return (
      <span
        aria-disabled
        title="You have used every brand slot on your plan."
        className={`${ADD_CLASS} cursor-not-allowed opacity-50`}
      >
        <Plus className="h-3.5 w-3.5" />
        New
      </span>
    )
  }
  return (
    <Link href={NEW_BRAND_HREF} className={ADD_CLASS}>
      <Plus className="h-3.5 w-3.5" />
      New
    </Link>
  )
}

function ProjectRow({ project }: { project: AccountProject }): JSX.Element {
  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--cat-hover)] text-[13px] font-semibold text-[var(--cat-ink)] uppercase">
        {project.name[0]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-[var(--cat-ink)]">{project.name}</p>
        <p className="truncate text-xs text-[var(--cat-ink-3)]">{project.url}</p>
      </div>
      <span className="hidden shrink-0 text-xs text-[var(--cat-ink-3)] sm:inline">
        Added {formatDate(project.createdAt)}
      </span>
      <DeleteProjectButton id={project.id} name={project.name} />
    </li>
  )
}

interface ProjectsListProps {
  projects: AccountProject[]
  /** Undefined means unlimited. */
  max?: number
  /** The organizations call failed — say so rather than implying zero projects. */
  unavailable?: boolean
}

/** The user's projects/organizations with an add action. */
export function ProjectsList({
  projects,
  max,
  unavailable = false,
}: ProjectsListProps): JSX.Element {
  // `max` is undefined for uncapped accounts — no denominator, and the add
  // button must never be disabled against a limit that doesn't exist.
  const atCapacity = max !== undefined && projects.length >= max
  const usageLabel =
    max === undefined
      ? `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`
      : `${projects.length} of ${max} used`
  const addButton = <AddProject atCapacity={atCapacity} />
  if (unavailable || projects.length === 0) {
    return (
      <SectionCard title="Projects" description={unavailable ? '' : usageLabel} action={addButton}>
        {unavailable ? (
          <SectionUnavailable what="projects" />
        ) : (
          <SectionEmpty message="No brands yet. Add one to start measuring its AI visibility." />
        )}
      </SectionCard>
    )
  }
  return (
    <SectionCard title="Projects" description={usageLabel} action={addButton} flush>
      <ul className="divide-y divide-[var(--cat-border-soft)]">
        {projects.map(p => (
          <ProjectRow key={p.id} project={p} />
        ))}
      </ul>
    </SectionCard>
  )
}
