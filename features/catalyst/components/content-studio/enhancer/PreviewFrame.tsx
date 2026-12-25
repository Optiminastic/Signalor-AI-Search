'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { Lock } from '@/lib/icons'

export type Device = 'desktop' | 'mobile'

/** The page is laid out at these widths, then scaled to fit the frame. */
export const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, mobile: 390 }

interface PreviewFrameProps {
  host: string
  device: Device
  onDevice: (device: Device) => void
  children: (scale: number) => ReactNode
}

const DEVICES = [
  { value: 'desktop' as const, label: 'Desktop' },
  { value: 'mobile' as const, label: 'Mobile' },
]

function useScale(device: Device): { ref: React.RefObject<HTMLDivElement | null>; scale: number } {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const scale = width ? Math.min(1, width / DEVICE_WIDTH[device]) : 0
  return { ref, scale }
}

function Dots(): JSX.Element {
  return (
    <span className="hidden shrink-0 gap-1.5 @md:flex" aria-hidden>
      <span className="size-2.5 rounded-full bg-[#ff5f57]" />
      <span className="size-2.5 rounded-full bg-[#febc2e]" />
      <span className="size-2.5 rounded-full bg-[#28c840]" />
    </span>
  )
}

/** A browser window round the page preview: address bar, and a Desktop/Mobile switch. */
export function PreviewFrame({ host, device, onDevice, children }: PreviewFrameProps): JSX.Element {
  const { ref, scale } = useScale(device)
  return (
    <div className="@container flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <div className="flex items-center gap-3 border-b border-[var(--cat-border-soft)] px-3.5 py-2">
        <Dots />
        <span className="mx-auto flex h-7 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--cat-hover)] px-2 text-[12px] text-[var(--cat-ink-2)] @md:max-w-[60%]">
          <Lock size={11} className="shrink-0 text-[var(--cat-ink-3)]" />
          <span className="truncate">{host}</span>
        </span>
        <Segmented options={DEVICES} value={device} onChange={onDevice} label="Preview size" />
      </div>
      <div ref={ref} className="relative min-h-0 flex-1 overflow-hidden bg-[var(--cat-hover)]">
        {scale > 0 && children(scale)}
      </div>
    </div>
  )
}
