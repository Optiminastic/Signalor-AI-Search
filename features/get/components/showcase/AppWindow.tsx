'use client'

import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { useFitZoom } from '../../hooks/useFitZoom'

import { DashSidebar } from './dashboard/DashSidebar'
import { DashTopbar } from './dashboard/DashTopbar'

/** The widths the dashboard is drawn at before it is scaled to the window. */
const SCREEN = { wide: 1760, compact: 560 }

interface AppWindowProps {
  /** The sidebar entry to light. */
  menu: string
  className?: string
  children: ReactNode
}

/**
 * The dashboard's shell at its real size, scaled down to fit: sidebar, top bar and
 * the open page. It is a picture, so nothing in it takes clicks or keyboard focus.
 */
export function AppWindow({ menu, className, children }: AppWindowProps): JSX.Element {
  const frame = useFitZoom(SCREEN)
  return (
    <div
      ref={frame}
      role="img"
      aria-label="Example of the Signalor.ai dashboard, with sample data"
      className={cn(
        '@container overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-canvas)] font-[family-name:var(--font-boardui)] shadow-md shadow-black/5',
        className,
      )}
    >
      {/* The sizer keeps the window at the screen's own shape while the screen is scaled. */}
      <div className="relative aspect-[560/760] @[640px]:aspect-[1760/1080]">
        <div
          inert
          className="absolute top-0 left-0 flex h-[760px] w-[560px] gap-2 p-2 [zoom:var(--fit,0.6)] @[640px]:h-[1080px] @[640px]:w-[1760px] @[640px]:[zoom:var(--fit,0.62)]"
        >
          <DashSidebar active={menu} />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden px-3.5 pt-3.5">
            <DashTopbar />
            <div className="mt-4 min-h-0 flex-1">{children}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
