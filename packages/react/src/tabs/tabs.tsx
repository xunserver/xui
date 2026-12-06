'use client'

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { isDevelopment } from '../internal/dev.js'
import {
  TabsOverlayContent,
  TabsOverlayList,
  TabsOverlayRoot,
  TabsOverlayTrigger,
} from '../internal/overlay/tabs.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type TabsOrientation = 'horizontal' | 'vertical'
export type TabsActivationMode = 'automatic' | 'manual'

interface TabsRegistry {
  register: (value: string) => () => void
}

const TabsRegistryContext = createContext<TabsRegistry | null>(null)

export interface TabsRootProps {
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  orientation?: TabsOrientation | undefined
  activationMode?: TabsActivationMode | undefined
  className?: string | undefined
  children?: ReactNode
}

export function TabsRoot({
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  activationMode = 'automatic',
  className,
  children,
}: TabsRootProps) {
  const counts = useRef(new Map<string, number>())
  const registry = useMemo<TabsRegistry>(
    () => ({
      register(value) {
        const next = (counts.current.get(value) ?? 0) + 1
        counts.current.set(value, next)
        if (next > 1 && isDevelopment()) {
          console.error(`[xui] Tabs value "${value}" is duplicated within one Tabs.Root.`)
        }
        return () => {
          const current = (counts.current.get(value) ?? 1) - 1
          if (current <= 0) counts.current.delete(value)
          else counts.current.set(value, current)
        }
      },
    }),
    [],
  )
  return (
    <TabsRegistryContext.Provider value={registry}>
      <TabsOverlayRoot
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        orientation={orientation}
        activationMode={activationMode}
        className={joinClassNames('xui-tabs', className)}
      >
        {children}
      </TabsOverlayRoot>
    </TabsRegistryContext.Provider>
  )
}

export interface TabsListProps extends ComponentPropsWithoutRef<'div'> {
  wrapFocus?: boolean | undefined
}

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, wrapFocus = true, ...props },
  ref,
) {
  return (
    <TabsOverlayList
      {...props}
      ref={ref}
      wrapFocus={wrapFocus}
      className={joinClassNames('xui-tabs-list', className)}
    />
  )
})

export interface TabsTriggerProps extends ComponentPropsWithoutRef<'button'> {
  value: string
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { className, type = 'button', value, disabled, ...props },
  ref,
) {
  const registry = useContext(TabsRegistryContext)
  useEffect(() => registry?.register(value), [registry, value])
  return (
    <TabsOverlayTrigger
      {...props}
      ref={ref}
      type={type}
      value={value}
      disabled={disabled}
      className={joinClassNames('xui-tabs-trigger', className)}
    />
  )
})

export interface TabsContentProps extends ComponentPropsWithoutRef<'div'> {
  value: string
}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { className, ...props },
  ref,
) {
  return (
    <TabsOverlayContent
      {...props}
      ref={ref}
      className={joinClassNames('xui-tabs-content', className)}
    />
  )
})
