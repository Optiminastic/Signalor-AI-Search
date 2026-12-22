'use client'

import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

interface SiteMotionConfigProps {
  children: ReactNode
}

/**
 * Honours the visitor's reduced-motion setting for every marketing reveal:
 * movement is dropped and only the fade remains.
 */
export function SiteMotionConfig({ children }: SiteMotionConfigProps): React.JSX.Element {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
