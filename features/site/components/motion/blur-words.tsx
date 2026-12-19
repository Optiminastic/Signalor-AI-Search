'use client'

import { motion } from 'motion/react'
import type { Variants } from 'motion/react'

import { REVEAL_EASE, REVEAL_VIEWPORT } from './motion-config'

interface BlurWordsProps {
  text: string
  /** Optional trailing words drawn in the accent colour. */
  accent?: string
  accentClassName?: string
}

const LINE: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.045 } } }
const WORD: Variants = {
  hidden: { opacity: 0.15, y: 10, filter: 'blur(10px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: REVEAL_EASE } },
}

function Words({ text, className }: { text: string; className?: string }): React.JSX.Element {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          data-reveal=""
          variants={WORD}
          className={`inline-block will-change-[filter,transform] ${className ?? ''}`}
        >
          {word}&nbsp;
        </motion.span>
      ))}
    </>
  )
}

/**
 * Headline text whose words sharpen into place one after another on first view.
 * Use inside a heading element, at most once per page.
 */
export function BlurWords({ text, accent, accentClassName }: BlurWordsProps): React.JSX.Element {
  return (
    <motion.span variants={LINE} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT}>
      <span className="sr-only">{accent ? `${text} ${accent}` : text}</span>
      <span aria-hidden>
        <Words text={text} />
        {accent ? <Words text={accent} className={accentClassName} /> : null}
      </span>
    </motion.span>
  )
}
