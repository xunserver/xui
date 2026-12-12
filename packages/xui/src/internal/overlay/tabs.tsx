'use client'

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { EngineTabs } from '../engine/adapter.js'
import { useControllableState } from '../state/use-controllable-state.js'

export type TabsOrientation = 'horizontal' | 'vertical'
export type TabsActivationMode = 'automatic' | 'manual'

const TabsValueContext = createContext<string | undefined>(undefined)

export interface TabsOverlayRootProps {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  orientation?: TabsOrientation | undefined
  activationMode?: TabsActivationMode | undefined
  className?: string | undefined
  children?: ReactNode
}

export function TabsOverlayRoot({
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  activationMode = 'automatic',
  className,
  children,
}: TabsOverlayRootProps) {
  const [resolvedValue, setResolvedValue] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next)
    },
  })
  return (
    <TabsValueContext.Provider value={resolvedValue}>
      <EngineTabs.Root
        value={resolvedValue}
        onValueChange={setResolvedValue}
        orientation={orientation}
        activationMode={activationMode}
        className={className}
      >
        {children}
      </EngineTabs.Root>
    </TabsValueContext.Provider>
  )
}

export interface TabsOverlayListProps extends ComponentPropsWithoutRef<'div'> {
  wrapFocus?: boolean | undefined
}

export const TabsOverlayList = forwardRef<HTMLDivElement, TabsOverlayListProps>(
  function TabsOverlayList({ wrapFocus = true, ...props }, ref) {
    return <EngineTabs.List {...props} ref={ref} loop={wrapFocus} />
  },
)

export interface TabsOverlayTriggerProps extends ComponentPropsWithoutRef<'button'> {
  value: string
}

export const TabsOverlayTrigger = forwardRef<HTMLButtonElement, TabsOverlayTriggerProps>(
  function TabsOverlayTrigger(props, ref) {
    return <EngineTabs.Trigger {...props} ref={ref} />
  },
)

export interface TabsOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  value: string
}

export const TabsOverlayContent = forwardRef<HTMLDivElement, TabsOverlayContentProps>(
  function TabsOverlayContent({ value, ...props }, ref) {
    const selectedValue = useContext(TabsValueContext)
    // NAV-001: inactive panels stay mounted (forceMount) but are removed from
    // the focus order and accessibility tree with the native hidden attribute.
    return (
      <EngineTabs.Content
        {...props}
        value={value}
        ref={ref}
        forceMount
        hidden={selectedValue !== value}
      />
    )
  },
)
