import type { ReactNode } from 'react'

import type { Brand } from '@/features/catalyst/brands-data'
import { BrandGeneralSettings } from '@/features/catalyst/components/brands/BrandGeneralSettings'
import { BrandPauseButton } from '@/features/catalyst/components/brands/BrandPauseButton'
import { BrandScheduleField } from '@/features/catalyst/components/brands/BrandScheduleField'
import { DeleteBrandAction } from '@/features/catalyst/components/brands/DeleteBrandAction'

const LABEL = 'mb-1.5 block text-[12px] font-medium text-[var(--cat-ink-2)]'
const ENGINES = ['ChatGPT', 'Gemini', 'Perplexity', 'Claude']

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}): JSX.Element {
  return (
    <section className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <header className="border-b border-[var(--cat-border)] px-5 py-4">
        <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">{title}</h2>
        {description && <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">{description}</p>}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}

function GeneralSection({ brand }: { brand: Brand }): JSX.Element {
  return (
    <Section title="General" description="Basic details for this brand.">
      <BrandGeneralSettings brand={brand} />
    </Section>
  )
}

function AnalysisSection({ brand }: { brand: Brand }): JSX.Element {
  return (
    <Section
      title="Analysis"
      description="How often we re-score this brand, and which engines we track."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <BrandScheduleField brand={brand} />
        <div>
          <label className={LABEL}>Engines tracked</label>
          <div className="flex flex-wrap gap-1.5">
            {ENGINES.map(e => (
              <span
                key={e}
                className="rounded-md border border-[var(--cat-border)] bg-[var(--cat-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--cat-ink-2)]"
              >
                {e}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}

function DangerZone({ brand }: { brand: Brand }): JSX.Element {
  return (
    <section className="overflow-hidden rounded-lg border border-[rgba(229,72,77,0.4)] bg-[var(--cat-card)]">
      <header className="border-b border-[rgba(229,72,77,0.25)] px-5 py-4">
        <h2 className="text-[15px] font-semibold text-[#E5484D]">Danger zone</h2>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          Pause scheduled analyses, or permanently delete this brand.
        </p>
        <BrandPauseButton brand={brand} />
        <DeleteBrandAction brand={brand} />
      </div>
    </section>
  )
}

/** Settings → Brands → General: details, analysis schedule, pause and delete. */
export function BrandSettingsView({ brand }: { brand: Brand }): JSX.Element {
  return (
    <div className="space-y-5">
      <GeneralSection brand={brand} />
      <AnalysisSection brand={brand} />
      <DangerZone brand={brand} />
    </div>
  )
}
