'use client'

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { EngineAccordion, EngineCollapsible } from '../engine/adapter.js'
import { useOpenState } from '../state/use-open-state.js'

const CollapsibleOpenContext = createContext<boolean | undefined>(undefined)

export type DisclosureOrientation = 'horizontal' | 'vertical'

export interface AccordionOverlayRootProps {
  selectionMode: 'single' | 'multiple'
  allowCollapse?: boolean | undefined
  value?: string | string[] | undefined
  defaultValue?: string | string[] | undefined
  onValueChange?: ((value: string | string[]) => void) | undefined
  disabled?: boolean | undefined
  orientation?: DisclosureOrientation | undefined
  className?: string | undefined
  children?: ReactNode
}

export function AccordionOverlayRoot({
  selectionMode,
  allowCollapse = false,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation = 'vertical',
  className,
  children,
}: AccordionOverlayRootProps) {
  if (selectionMode === 'single') {
    return (
      <EngineAccordion.Root
        type="single"
        collapsible={allowCollapse}
        value={typeof value === 'string' ? value : undefined}
        defaultValue={typeof defaultValue === 'string' ? defaultValue : undefined}
        onValueChange={(next) => onValueChange?.(next)}
        disabled={disabled}
        orientation={orientation}
        className={className}
      >
        {children}
      </EngineAccordion.Root>
    )
  }
  return (
    <EngineAccordion.Root
      type="multiple"
      value={Array.isArray(value) ? value : undefined}
      defaultValue={Array.isArray(defaultValue) ? defaultValue : undefined}
      onValueChange={(next) => onValueChange?.(next)}
      disabled={disabled}
      orientation={orientation}
      className={className}
    >
      {children}
    </EngineAccordion.Root>
  )
}

export interface AccordionOverlayItemProps extends ComponentPropsWithoutRef<'div'> {
  value: string
  disabled?: boolean | undefined
}

export const AccordionOverlayItem = forwardRef<HTMLDivElement, AccordionOverlayItemProps>(
  function AccordionOverlayItem({ value, disabled, ...props }, ref) {
    return <EngineAccordion.Item {...props} ref={ref} value={value} disabled={disabled} />
  },
)

export interface AccordionOverlayHeaderProps extends ComponentPropsWithoutRef<'h3'> {}

export const AccordionOverlayHeader = forwardRef<HTMLHeadingElement, AccordionOverlayHeaderProps>(
  function AccordionOverlayHeader(props, ref) {
    return <EngineAccordion.Header {...props} ref={ref} />
  },
)

export interface AccordionOverlayTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AccordionOverlayTrigger = forwardRef<HTMLButtonElement, AccordionOverlayTriggerProps>(
  function AccordionOverlayTrigger({ render, ...props }, ref) {
    if (render !== undefined) {
      return <EngineAccordion.Trigger asChild>{render}</EngineAccordion.Trigger>
    }
    return <EngineAccordion.Trigger {...props} ref={ref} />
  },
)

export interface AccordionOverlayContentProps extends ComponentPropsWithoutRef<'div'> {}

export const AccordionOverlayContent = forwardRef<HTMLDivElement, AccordionOverlayContentProps>(
  function AccordionOverlayContent(props, ref) {
    return <EngineAccordion.Content {...props} ref={ref} />
  },
)

export interface CollapsibleOverlayRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  disabled?: boolean | undefined
  className?: string | undefined
  children?: ReactNode
}

export function CollapsibleOverlayRoot({
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  className,
  children,
}: CollapsibleOverlayRootProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  return (
    <CollapsibleOpenContext.Provider value={resolvedOpen}>
      <EngineCollapsible.Root
        open={resolvedOpen}
        onOpenChange={setOpen}
        disabled={disabled}
        className={className}
      >
        {children}
      </EngineCollapsible.Root>
    </CollapsibleOpenContext.Provider>
  )
}

export interface CollapsibleOverlayTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const CollapsibleOverlayTrigger = forwardRef<
  HTMLButtonElement,
  CollapsibleOverlayTriggerProps
>(function CollapsibleOverlayTrigger({ render, ...props }, ref) {
  if (render !== undefined) {
    return <EngineCollapsible.Trigger asChild>{render}</EngineCollapsible.Trigger>
  }
  return <EngineCollapsible.Trigger {...props} ref={ref} />
})

export interface CollapsibleOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  keepMounted?: boolean | undefined
}

export const CollapsibleOverlayContent = forwardRef<
  HTMLDivElement,
  CollapsibleOverlayContentProps
>(function CollapsibleOverlayContent({ keepMounted = false, ...props }, ref) {
  const open = useContext(CollapsibleOpenContext)
  return (
    <EngineCollapsible.Content
      {...props}
      ref={ref}
      forceMount={keepMounted || undefined}
      hidden={open === false ? true : undefined}
    />
  )
})
