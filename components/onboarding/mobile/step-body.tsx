import { motion } from 'motion/react'
import type { ReactNode } from 'react'

interface StepBodyProps {
  title: string
  description?: string
  /** Column headings that stay put while the list scrolls. */
  columns?: ReactNode
  children: ReactNode
  /** The buttons at the bottom of the screen. */
  footer: ReactNode
}

/** Everything under the brand card: heading, a list that scrolls, and the buttons. */
export function StepBody(props: StepBodyProps): JSX.Element {
  const { title, description, columns, children, footer } = props
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-5 pt-6"
      >
        <h1 className="text-foreground text-[20px] leading-tight font-semibold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-[14.5px] leading-snug text-balance text-neutral-500">
            {description}
          </p>
        )}
        {columns && (
          <div className="mt-3.5 flex justify-between gap-4 border-b border-neutral-300 pb-2 text-[13px] text-neutral-600">
            {columns}
          </div>
        )}
      </motion.div>
      <div
        data-fly-list
        // `relative` keeps the rows' screen-reader text inside; without it the whole page scrolls.
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,#000_calc(100%-18px),transparent)] px-5 pb-4"
      >
        {children}
      </div>
      <footer className="relative px-5 pt-3 pb-[max(1.125rem,env(safe-area-inset-bottom))]">
        {footer}
      </footer>
    </>
  )
}
