'use client'

import { useState, type DragEvent } from 'react'

import {
  isCalendarDrag,
  readDrop,
  type CalendarDrop,
} from '@/features/catalyst/components/content-studio/calendar-dnd'

export interface DayDropProps {
  onDragOver: (event: DragEvent) => void
  onDragLeave: () => void
  onDrop: (event: DragEvent) => void
}

/** A day cell that accepts entries and ideas; `over` lights it up while something hovers. */
export function useDayDrop(
  enabled: boolean,
  onDropped: (drop: CalendarDrop) => void,
): { over: boolean; props: DayDropProps | Record<string, never> } {
  const [over, setOver] = useState(false)
  if (!enabled) return { over: false, props: {} }
  return {
    over,
    props: {
      onDragOver: event => {
        if (!isCalendarDrag(event)) return
        event.preventDefault()
        if (!over) setOver(true)
      },
      onDragLeave: () => setOver(false),
      onDrop: event => {
        event.preventDefault()
        setOver(false)
        const drop = readDrop(event)
        if (drop) onDropped(drop)
      },
    },
  }
}
