'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { isDevelopment } from '../internal/dev.js'
import {
  ResizableOverlayHandle,
  ResizableOverlayPanel,
  ResizableOverlayRoot,
  type ResizableOrientation,
} from '../internal/layout/resizable.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type { ResizableOrientation }

export type ResizableSize = `${number}%` | `${number}px` | `${number}rem`
export type ResizablePercentage = `${number}%`
export type ResizableLayout = Readonly<Record<string, ResizablePercentage>>

const sizePattern = /^\d+(\.\d+)?(%|px|rem)$/
const percentagePattern = /^\d+(\.\d+)?%$/

function assertSize(name: string, value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  if (!sizePattern.test(value)) {
    if (isDevelopment()) {
      console.error(
        `[xui] Resizable ${name} must be an explicit size like "30%", "240px", or "20rem".`,
      )
    }
    return undefined
  }
  return value
}

function validateLayout(layout: ResizableLayout | undefined): ResizableLayout | undefined {
  if (layout === undefined) return undefined
  const entries: Array<[string, ResizablePercentage]> = []
  for (const [id, value] of Object.entries(layout)) {
    if (percentagePattern.test(value)) {
      entries.push([id, value])
    } else if (isDevelopment()) {
      console.error(`[xui] Resizable initialLayout["${id}"] must be a percentage like "30%".`)
    }
  }
  return Object.fromEntries(entries)
}

export interface ResizableRootProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: ResizableOrientation | undefined
  initialLayout?: ResizableLayout | undefined
  onLayoutChange?: ((layout: ResizableLayout) => void) | undefined
  onLayoutCommit?:
    | ((layout: ResizableLayout, detail: { isUserInteraction: boolean }) => void)
    | undefined
  disabled?: boolean | undefined
}

export const ResizableRoot = forwardRef<HTMLDivElement, ResizableRootProps>(
  function ResizableRoot(
    {
      orientation = 'horizontal',
      initialLayout,
      onLayoutChange,
      onLayoutCommit,
      disabled = false,
      className,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <ResizableOverlayRoot
        {...props}
        ref={ref}
        orientation={orientation}
        initialLayout={validateLayout(initialLayout)}
        onLayoutChange={onLayoutChange}
        onLayoutCommit={onLayoutCommit}
        disabled={disabled}
        data-orientation={orientation}
        data-disabled={disabled ? '' : undefined}
        className={joinClassNames('xui-resizable-root', className)}
      >
        {children}
      </ResizableOverlayRoot>
    )
  },
)

export interface ResizablePanelProps extends ComponentPropsWithoutRef<'div'> {
  id: string
  initialSize?: ResizableSize | undefined
  minimum?: ResizableSize | undefined
  maximum?: ResizableSize | undefined
  allowCollapse?: boolean | undefined
  collapsed?: ResizableSize | undefined
  disabled?: boolean | undefined
}

export const ResizablePanel = forwardRef<HTMLDivElement, ResizablePanelProps>(
  function ResizablePanel(
    {
      id,
      initialSize,
      minimum,
      maximum,
      allowCollapse = false,
      collapsed,
      disabled = false,
      className,
      children,
      style,
      ...props
    },
    ref,
  ) {
    return (
      <ResizableOverlayPanel
        {...props}
        style={{ overflow: 'visible', ...style }}
        ref={ref}
        id={id}
        initialSize={assertSize('initialSize', initialSize)}
        minimum={assertSize('minimum', minimum)}
        maximum={assertSize('maximum', maximum)}
        allowCollapse={allowCollapse}
        collapsed={assertSize('collapsed', collapsed)}
        disabled={disabled}
        data-disabled={disabled ? '' : undefined}
        className={joinClassNames('xui-resizable-panel', className)}
      >
        {children}
      </ResizableOverlayPanel>
    )
  },
)

export interface ResizableHandleProps extends ComponentPropsWithoutRef<'div'> {
  disabled?: boolean | undefined
}

export const ResizableHandle = forwardRef<HTMLDivElement, ResizableHandleProps>(
  function ResizableHandle({ disabled = false, className, ...props }, ref) {
    return (
      <ResizableOverlayHandle
        {...props}
        ref={ref}
        disabled={disabled}
        className={joinClassNames('xui-resizable-handle', className)}
      />
    )
  },
)
