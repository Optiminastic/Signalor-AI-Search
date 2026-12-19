'use client'

import { useState } from 'react'

import type { ArticleSettings } from '@/lib/api/content-studio'

import { ContentSection } from './ContentSection'
import { FormattingSection } from './FormattingSection'
import { ImagesSection } from './ImagesSection'
import { KnowledgeSection } from './KnowledgeSection'
import { LinkingSection } from './LinkingSection'
import type { SectionProps } from './settings-patch'
import { StructureSection } from './StructureSection'
import { TranslateSection } from './TranslateSection'

const TABS: { key: string; label: string; Section: (p: SectionProps) => JSX.Element }[] = [
  { key: 'content', label: 'Content', Section: ContentSection },
  { key: 'knowledge', label: 'Knowledge', Section: KnowledgeSection },
  { key: 'formatting', label: 'Formatting', Section: FormattingSection },
  { key: 'structure', label: 'Structure', Section: StructureSection },
  { key: 'linking', label: 'Linking', Section: LinkingSection },
  { key: 'images', label: 'Images', Section: ImagesSection },
  { key: 'translate', label: 'Translate', Section: TranslateSection },
]

interface SettingsFormProps {
  settings: ArticleSettings
  onChange: (next: ArticleSettings) => void
}

/** The article setup: a tab list on the left, the chosen group's fields on the right. */
export function SettingsForm({ settings, onChange }: SettingsFormProps): JSX.Element {
  const [tab, setTab] = useState(TABS[0].key)
  const { Section } = TABS.find(t => t.key === tab) ?? TABS[0]
  return (
    <div className="flex min-h-[340px] flex-col gap-4 sm:flex-row">
      <nav
        aria-label="Article setup"
        className="flex shrink-0 gap-1 overflow-x-auto sm:w-[150px] sm:flex-col"
      >
        {TABS.map(t => (
          <button
            key={t.key}
            type="button"
            aria-current={t.key === tab ? 'true' : undefined}
            onClick={() => setTab(t.key)}
            className={`h-8 shrink-0 cursor-pointer rounded-md px-3 text-left text-[13px] font-medium transition-colors ${
              t.key === tab
                ? 'bg-[var(--cat-hover)] text-[var(--cat-ink)]'
                : 'text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="min-w-0 flex-1">
        <Section settings={settings} onChange={onChange} />
      </div>
    </div>
  )
}
