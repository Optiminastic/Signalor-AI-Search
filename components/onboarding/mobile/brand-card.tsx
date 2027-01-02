import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { BrandLogo } from '../brand-logo'

import { CountUp } from './count-up'

const CARD_CORNER_PX = 22
/** Longer market names ("United States") get two small lines instead of being cut. */
const SHORT_MARKET = 6

export type CardCell = 'market' | 'competitors' | 'prompts' | 'keywords'

export interface BrandFacts {
  market: string
  /** Null until it is known: the cell shows an empty bar. */
  competitors: number | null
  prompts: number | null
  keywords: number | null
}

interface CellProps {
  cell: CardCell
  label: string
  value: string | number | null
  lit: boolean
  onClick?: () => void
}

function CellValue({ value }: { value: string | number | null }): JSX.Element {
  if (value === null || value === '') {
    return <span className="mt-2 block h-2 w-9 rounded-full bg-neutral-200" />
  }
  if (typeof value === 'number') return <CountUp value={value} />
  return <>{value}</>
}

function Cell({ cell, label, value, lit, onClick }: CellProps): JSX.Element {
  const small = typeof value === 'string' && value.length > SHORT_MARKET
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick, 'aria-label': `Change ${label}` } : {})}
      data-cell={cell}
      className={cn(
        'flex min-w-0 flex-col items-start justify-start rounded-[10px] px-2 py-1.5 text-left transition-colors duration-300 max-[350px]:px-1.5',
        lit && 'bg-[#fbe6e2]',
      )}
    >
      <span
        className={cn(
          'block text-[12.5px] max-[350px]:text-[11px]',
          lit ? 'text-primary-ink' : 'text-neutral-600',
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          'block min-h-[26px] font-semibold tabular-nums',
          small ? 'pt-0.5 text-[13px] leading-[1.15]' : 'text-[19px] leading-[26px]',
          lit ? 'text-[#a92f25]' : 'text-foreground',
        )}
      >
        <CellValue value={value} />
      </span>
    </Tag>
  )
}

interface BrandCardProps {
  name: string
  site: string
  facts: BrandFacts
  /** The cells the current page is about. */
  lit: CardCell[]
  onMarket?: () => void
  /** The last page: the card fills the screen and shows this instead of the four cells. */
  review?: ReactNode
}

/** The brand as one card, which every page adds to. */
export function BrandCard(props: BrandCardProps): JSX.Element {
  const { name, site, facts, lit, onMarket, review } = props
  return (
    <section
      aria-label={name}
      className={cn('relative p-2.5', review && 'flex min-h-0 flex-1 flex-col')}
    >
      <motion.div
        layout
        layoutId="brand-card"
        style={{ borderRadius: CARD_CORNER_PX }}
        className="absolute inset-0 bg-white shadow-[0_0_0_1px_#e4e2de,0_10px_26px_#0000000f]"
      />
      <div className="relative flex items-center gap-3 px-2 pt-1.5 pb-3">
        <motion.div layoutId="brand-logo">
          <BrandLogo site={site} name={name} size="lg" />
        </motion.div>
        <div className="min-w-0">
          <motion.p
            layoutId="brand-name"
            className="text-foreground w-fit max-w-full truncate text-[22px] leading-tight font-semibold tracking-tight"
          >
            {name}
          </motion.p>
          {/* Waits for the name to land, so the two never overlap on the way in. */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="truncate text-[13.5px] text-neutral-500"
          >
            {site}
          </motion.p>
        </div>
      </div>
      {review ?? (
        <div className="relative grid grid-cols-[1fr_1.25fr_1fr_1.05fr] gap-1 border-t border-neutral-200 pt-2.5">
          <Cell
            cell="market"
            label="Market"
            value={facts.market}
            lit={lit.includes('market')}
            onClick={onMarket}
          />
          <Cell
            cell="competitors"
            label="Competitors"
            value={facts.competitors}
            lit={lit.includes('competitors')}
          />
          <Cell
            cell="prompts"
            label="Prompts"
            value={facts.prompts}
            lit={lit.includes('prompts')}
          />
          <Cell
            cell="keywords"
            label="Keywords"
            value={facts.keywords}
            lit={lit.includes('keywords')}
          />
        </div>
      )}
    </section>
  )
}
