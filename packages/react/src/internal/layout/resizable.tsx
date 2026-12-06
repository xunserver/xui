'use client'

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
} from 'react'
import {
  EngineResizableGroup,
  EngineResizablePanel,
  EngineResizableSeparator,
} from '../engine/adapter.js'

export type ResizableOrientation = 'horizontal' | 'vertical'
export type ResizablePercentage = `${number}%`
export type ResizableLayoutRecord = Readonly<Record<string, ResizablePercentage>>

const ResizableOrientationContext = createContext<ResizableOrientation>('horizontal')

export function useResizableOrientation(): ResizableOrientation {
  return useContext(ResizableOrientationContext)
}

export function toResizableLayout(
  layout: Readonly<Record<string, number>>,
): Record<string, ResizablePercentage> {
  return Object.fromEntries(
    Object.entries(layout).map(([id, value]) => [id, `${value}%` as ResizablePercentage]),
  )
}

export function fromResizableLayout(
  layout: Readonly<Record<string, ResizablePercentage>>,
): Record<string, number> {
  return Object.fromEntries(
    Object.entries(layout).map(([id, value]) => [id, Number.parseFloat(value)]),
  )
}

export interface ResizableOverlayRootProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: ResizableOrientation | undefined
  initialLayout?: ResizableLayoutRecord | undefined
  disabled?: boolean | undefined
  onLayoutChange?: ((layout: ResizableLayoutRecord) => void) | undefined
  onLayoutCommit?:
    | ((layout: ResizableLayoutRecord, detail: { isUserInteraction: boolean }) => void)
    | undefined
}

export const ResizableOverlayRoot = forwardRef<HTMLDivElement, ResizableOverlayRootProps>(
  function ResizableOverlayRoot(
    {
      orientation = 'horizontal',
      initialLayout,
      disabled = false,
      onLayoutChange,
      onLayoutCommit,
      ...props
    },
    ref,
  ) {
    return (
      <ResizableOrientationContext.Provider value={orientation}>
        <EngineResizableGroup
          {...props}
          elementRef={ref}
          orientation={orientation}
          defaultLayout={initialLayout === undefined ? undefined : fromResizableLayout(initialLayout)}
          disabled={disabled}
          onLayoutChange={(layout) => onLayoutChange?.(toResizableLayout(layout))}
          onLayoutChanged={(layout, meta) =>
            onLayoutCommit?.(toResizableLayout(layout), { isUserInteraction: meta.isUserInteraction })
          }
        />
      </ResizableOrientationContext.Provider>
    )
  },
)

export interface ResizableOverlayPanelProps extends ComponentPropsWithoutRef<'div'> {
  id: string
  initialSize?: string | undefined
  minimum?: string | undefined
  maximum?: string | undefined
  allowCollapse?: boolean | undefined
  collapsed?: string | undefined
  disabled?: boolean | undefined
}

export const ResizableOverlayPanel = forwardRef<HTMLDivElement, ResizableOverlayPanelProps>(
  function ResizableOverlayPanel(
    {
      id,
      initialSize,
      minimum,
      maximum,
      allowCollapse = false,
      collapsed,
      disabled = false,
      ...props
    },
    ref,
  ) {
    return (
      <EngineResizablePanel
        {...props}
        elementRef={ref}
        id={id}
        defaultSize={initialSize}
        minSize={minimum}
        maxSize={maximum}
        collapsible={allowCollapse}
        collapsedSize={collapsed}
        disabled={disabled}
      />
    )
  },
)

export interface ResizableOverlayHandleProps extends ComponentPropsWithoutRef<'div'> {
  disabled?: boolean | undefined
}

export const ResizableOverlayHandle = forwardRef<HTMLDivElement, ResizableOverlayHandleProps>(
  function ResizableOverlayHandle({ disabled = false, ...props }, ref) {
    const orientation = useResizableOrientation()
    const separatorOrientation = orientation === 'horizontal' ? 'vertical' : 'horizontal'
    return (
      <EngineResizableSeparator
        {...props}
        elementRef={ref}
        disabled={disabled}
        data-orientation={separatorOrientation}
        data-disabled={disabled ? '' : undefined}
      />
    )
  },
)
