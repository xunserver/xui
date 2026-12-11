'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import {
  CollapsibleOverlayContent,
  CollapsibleOverlayRoot,
  CollapsibleOverlayTrigger,
} from '../internal/overlay/disclosure.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export interface CollapsibleRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  disabled?: boolean | undefined
  className?: string | undefined
  children?: ReactNode
}

export function CollapsibleRoot({
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  className,
  children,
}: CollapsibleRootProps) {
  return (
    <CollapsibleOverlayRoot
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      disabled={disabled}
      className={joinClassNames('xui-collapsible', className)}
    >
      {children}
    </CollapsibleOverlayRoot>
  )
}

export interface CollapsibleTriggerProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const CollapsibleTrigger = forwardRef<HTMLElement, CollapsibleTriggerProps>(
  function CollapsibleTrigger({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('xui-collapsible-trigger', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <CollapsibleOverlayTrigger render={composed} />
    }
    ownProps.type = type
    return (
      <CollapsibleOverlayTrigger
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)

export interface CollapsibleIndicatorProps extends ComponentPropsWithoutRef<'span'> {}

export const CollapsibleIndicator = forwardRef<HTMLSpanElement, CollapsibleIndicatorProps>(
  function CollapsibleIndicator({ className, children, ...props }, ref) {
    return (
      <span
        {...props}
        ref={ref}
        className={joinClassNames('xui-collapsible-indicator', className)}
        aria-hidden="true"
      >
        {children ?? <ChevronDownIcon />}
      </span>
    )
  },
)

export interface CollapsibleContentProps extends ComponentPropsWithoutRef<'div'> {
  keepMounted?: boolean | undefined
}

export const CollapsibleContent = forwardRef<HTMLDivElement, CollapsibleContentProps>(
  function CollapsibleContent({ className, keepMounted, ...props }, ref) {
    return (
      <CollapsibleOverlayContent
        {...props}
        ref={ref}
        keepMounted={keepMounted}
        className={joinClassNames('xui-collapsible-content', className)}
      />
    )
  },
)
