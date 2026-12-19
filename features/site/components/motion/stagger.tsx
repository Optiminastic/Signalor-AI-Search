'use client'

import { motion } from 'motion/react'
import type { Variants } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'

import { REVEAL_EASE, REVEAL_VIEWPORT, STAGGER_STEP } from './motion-config'

type StaggerTag = 'div' | 'ul' | 'ol'
type StaggerItemTag = 'div' | 'li'
type StaggerEffect = 'rise' | 'pop'

interface StaggerProps {
  children: ReactNode
  className?: string
  as?: StaggerTag
}

interface StaggerItemProps {
  children: ReactNode
  className?: string
  as?: StaggerItemTag
  /** `rise` fades up (cards); `pop` scales in with a small turn (icons, chips). */
  effect?: StaggerEffect
  style?: CSSProperties
}

const CONTAINER: Variants = { hidden: {}, show: { transition: { staggerChildren: STAGGER_STEP } } }

const ITEM: Record<StaggerEffect, Variants> = {
  rise: {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: REVEAL_EASE } },
  },
  pop: {
    hidden: { opacity: 0, scale: 0.6, rotate: -10 },
    show: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: { type: 'spring', stiffness: 260, damping: 20 },
    },
  },
}

const CONTAINER_TAGS = { div: motion.div, ul: motion.ul, ol: motion.ol }
const ITEM_TAGS = { div: motion.div, li: motion.li }

/** A list or grid whose `StaggerItem` children reveal one after another on first view. */
export function Stagger({ children, className, as = 'div' }: StaggerProps): React.JSX.Element {
  const Tag = CONTAINER_TAGS[as]
  return (
    <Tag
      className={className}
      variants={CONTAINER}
      initial="hidden"
      whileInView="show"
      viewport={REVEAL_VIEWPORT}
    >
      {children}
    </Tag>
  )
}

/** One child of `Stagger`. Outside a `Stagger` it renders statically. */
export function StaggerItem({
  children,
  className,
  as = 'div',
  effect = 'rise',
  style,
}: StaggerItemProps): React.JSX.Element {
  const Tag = ITEM_TAGS[as]
  return (
    <Tag data-reveal="" className={className} style={style} variants={ITEM[effect]}>
      {children}
    </Tag>
  )
}
