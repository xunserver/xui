'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactElement } from 'react'
import { EngineToolbar } from '../engine/adapter.js'

export type ToolbarOrientation = 'horizontal' | 'vertical'

export interface ToolbarOverlayRootProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: ToolbarOrientation | undefined
}

export const ToolbarOverlayRoot = forwardRef<HTMLDivElement, ToolbarOverlayRootProps>(
  function ToolbarOverlayRoot({ orientation = 'horizontal', dir, ...props }, ref) {
    const resolvedDir = dir === 'ltr' || dir === 'rtl' ? dir : undefined
    return (
      <EngineToolbar.Root {...props} ref={ref} orientation={orientation} dir={resolvedDir} />
    )
  },
)

export interface ToolbarOverlayItemProps {
  render: ReactElement<Record<string, unknown>>
}

export function ToolbarOverlayItem({ render }: ToolbarOverlayItemProps) {
  return <EngineToolbar.Button asChild>{render}</EngineToolbar.Button>
}

export interface ToolbarOverlayLinkProps {
  render: ReactElement<Record<string, unknown>>
}

export function ToolbarOverlayLink({ render }: ToolbarOverlayLinkProps) {
  return <EngineToolbar.Link asChild>{render}</EngineToolbar.Link>
}

export interface ToolbarOverlaySeparatorProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: ToolbarOrientation | undefined
}

export const ToolbarOverlaySeparator = forwardRef<HTMLDivElement, ToolbarOverlaySeparatorProps>(
  function ToolbarOverlaySeparator({ orientation = 'vertical', ...props }, ref) {
    return <EngineToolbar.Separator {...props} ref={ref} orientation={orientation} />
  },
)
