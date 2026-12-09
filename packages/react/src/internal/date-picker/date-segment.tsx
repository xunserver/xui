'use client'

import { useRef } from 'react'
import { EngineUseDateSegment, type EngineDateSegment } from '../engine/adapter.js'
import { useDatePickerContext } from './context.js'

export function DateSegment({ segment }: { segment: EngineDateSegment }) {
  const { fieldState } = useDatePickerContext()
  const ref = useRef<HTMLSpanElement>(null)
  const { segmentProps } = EngineUseDateSegment(segment, fieldState, ref)
  return (
    <span
      {...segmentProps}
      ref={ref}
      className="xui-date-picker-segment"
      data-segment-type={segment.type}
    >
      {segment.text}
    </span>
  )
}
