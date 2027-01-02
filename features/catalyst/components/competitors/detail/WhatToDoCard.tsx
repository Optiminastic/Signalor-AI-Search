'use client'

import Link from 'next/link'

import { lessons, type Lesson } from '@/features/catalyst/competitor-advice'
import type { AuditRow } from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { useBrandPath } from '@/hooks/useBrandPath'

function LessonRow({ lesson, name }: { lesson: Lesson; name: string }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-1 border-t border-[var(--cat-border)] py-3 first:border-t-0 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1 basis-[260px]">
        <p className="text-[13px] font-medium text-[var(--cat-ink)]">{lesson.advice}</p>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          {lesson.label}. {name}: {lesson.rival}. You: {lesson.you}.
        </p>
      </div>
      <Link
        href={brandPath(lesson.place.page)}
        className="shrink-0 text-[12.5px] font-medium text-[var(--cat-ink)] underline underline-offset-2"
      >
        {lesson.place.link}
      </Link>
    </li>
  )
}

/** What the competitor does better, each with the step that closes the gap. */
export function WhatToDoCard({ rows, name }: { rows: AuditRow[]; name: string }): JSX.Element {
  const found = lessons(rows)
  return (
    <DetailCard
      title={`What ${name} does better, and what to do`}
      note="The widest gaps between the two sites that you can close"
    >
      {found.length === 0 ? (
        <p className="text-[12.5px] text-[var(--cat-ink-2)]">
          {name} has no clear lead over you on these checks.
        </p>
      ) : (
        <ul>
          {found.map(lesson => (
            <LessonRow key={lesson.label} lesson={lesson} name={name} />
          ))}
        </ul>
      )}
    </DetailCard>
  )
}
