'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { EnginePopper } from '../engine/adapter.js'

export type PositionSide = 'top' | 'right' | 'bottom' | 'left'
export type PositionAlign = 'start' | 'center' | 'end'

export interface PositionRootProps {
  children?: ReactNode
}

export interface PositionAnchorProps extends ComponentPropsWithoutRef<'div'> {}

export interface PositionContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: PositionSide | undefined
  sideOffset?: number | undefined
  align?: PositionAlign | undefined
  alignOffset?: number | undefined
  arrowPadding?: number | undefined
  avoidCollisions?: boolean | undefined
  collisionBoundary?: Element | null | Array<Element | null> | undefined
  collisionPadding?: number | Partial<Record<PositionSide, number>> | undefined
  hideWhenDetached?: boolean | undefined
}

export interface PositionArrowProps extends ComponentPropsWithoutRef<'svg'> {}

export function PositionRoot({ children }: PositionRootProps) {
  return <EnginePopper.Root>{children}</EnginePopper.Root>
}

export const PositionAnchor = forwardRef<HTMLDivElement, PositionAnchorProps>(
  function PositionAnchor(props, ref) {
    return <EnginePopper.Anchor {...props} ref={ref} />
  },
)

export const PositionContent = forwardRef<HTMLDivElement, PositionContentProps>(
  function PositionContent(props, ref) {
    return <EnginePopper.Content {...props} ref={ref} />
  },
)

export const PositionArrow = forwardRef<SVGSVGElement, PositionArrowProps>(
  function PositionArrow(props, ref) {
    return <EnginePopper.Arrow {...props} ref={ref} />
  },
)

export const Position = {
  Root: PositionRoot,
  Anchor: PositionAnchor,
  Content: PositionContent,
  Arrow: PositionArrow,
}
